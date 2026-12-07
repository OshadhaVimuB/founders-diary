import { client } from "@/lib/amplify/data";
import type { Schema } from "@/amplify/data/resource";
import {
  runIntake,
  type Entry,
  type Version,
} from "@/lib/entries/api";
import { check, listAll, byTime, type Report } from "@/lib/meetings/api";
import { loadCommitments } from "./derived";

export { loadCommitments };

export type Commitment = Schema["Commitment"]["type"];
export type Rating = "useful" | "wrong" | "known";

export type DiaryVersion = {
  version: Version;
  report: Report | null;
  votes: { seatId: string; decision: string }[];
};

export type DiaryEntry = {
  entry: Entry;
  versions: DiaryVersion[];
};

export type Diary = {
  entries: DiaryEntry[];
  commitments: Commitment[];
};

const byNumber = (a: Version, b: Version) => a.versionNumber - b.versionNumber;

// Everything the diary shows: entries with versions, latest report and votes
export async function loadDiary(): Promise<Diary> {
  const [entries, versions, reports, votes, commitments] = await Promise.all([
    listAll((nextToken) => client.models.Entry.list({ nextToken })),
    listAll((nextToken) => client.models.ProposalVersion.list({ nextToken })),
    listAll((nextToken) => client.models.BoardReport.list({ nextToken })),
    listAll((nextToken) => client.models.Vote.list({ nextToken })),
    listAll((nextToken) => client.models.Commitment.list({ nextToken })),
  ]);
  const out = entries
    .map((entry) => ({
      entry,
      versions: versions
        .filter((v) => v.entryId === entry.id)
        .sort(byNumber)
        .map((version) => {
          const report =
            reports
              .filter((r) => r.versionId === version.id)
              .sort(byTime)
              .at(-1) ?? null;
          return {
            version,
            report,
            votes: votes
              .filter((v) => report && v.meetingId === report.meetingId)
              .map((v) => ({
                seatId: v.seatId,
                decision: v.decision ?? "",
              })),
          };
        }),
    }))
    .sort((a, b) => (b.entry.updatedAt ?? "").localeCompare(a.entry.updatedAt ?? ""));
  return { entries: out, commitments };
}

// recommendationId is "<reportId>:<index>" so one recommendation is accepted once
export async function acceptRecommendation(
  entryId: string,
  recommendationId: string,
  text: string,
) {
  const made = check(
    await client.models.Commitment.create({
      entryId,
      recommendationId,
      text,
      status: "open",
    }),
  );
  if (!made) throw new Error("Could not save the commitment");
  return made;
}

export async function setCommitmentStatus(
  id: string,
  status: "open" | "kept" | "dropped",
) {
  return check(await client.models.Commitment.update({ id, status }));
}

export async function dropCommitment(id: string) {
  check(await client.models.Commitment.delete({ id }));
}

const ruleSource = (entryId: string, findingId: string) =>
  `entry:${entryId}:finding:${findingId}`;

// Rates a finding; "wrong" also teaches that seat a rule for similar proposals
export async function rateFinding(
  finding: Schema["Finding"]["type"],
  entry: Entry,
  rating: Rating | null,
) {
  check(
    await client.models.Finding.update({ id: finding.id, rating }),
  );
  const source = ruleSource(entry.id, finding.id);
  const existing = await listAll((nextToken) =>
    client.models.LearnedRule.list({
      filter: { sourceType: { eq: source } },
      nextToken,
    }),
  );
  if (rating !== "wrong") {
    await Promise.all(
      existing.map((r) => client.models.LearnedRule.delete({ id: r.id })),
    );
    return;
  }
  if (existing.length || !finding.seatId) return;
  const text = finding.text.replace(/\s+/g, " ").trim().slice(0, 240);
  check(
    await client.models.LearnedRule.create({
      seatId: finding.seatId,
      category: entry.category ?? null,
      ruleText: `The founder marked a similar finding as wrong: "${text}". Raise this kind of point only when the proposal clearly supports it.`,
      sourceType: source,
    }),
  );
}

// Saves a revised proposal as the next version and runs the gap check on it
export async function createRevision(
  entry: Entry,
  value: { html: string; text: string },
) {
  const latest = await listAll((nextToken) =>
    client.models.ProposalVersion.list({
      filter: { entryId: { eq: entry.id } },
      nextToken,
    }),
  );
  const next = Math.max(0, ...latest.map((v) => v.versionNumber)) + 1;
  const version = check(
    await client.models.ProposalVersion.create({
      entryId: entry.id,
      versionNumber: next,
      sourceType: "text",
      richText: value.html,
      extractedText: value.text,
      wordCount: value.text.split(/\s+/).filter(Boolean).length,
    }),
  );
  if (!version) throw new Error("Could not save the revision");
  check(
    await client.models.Entry.update({
      id: entry.id,
      currentVersionId: version.id,
      status: "gapCheck",
    }),
  );
  let intakeFailed = false;
  try {
    await runIntake(entry, version);
  } catch {
    intakeFailed = true;
  }
  return { versionId: version.id, intakeFailed };
}

// Versions of one entry, each with its latest report
export async function loadVersionReports(entryId: string) {
  const versions = await listAll((nextToken) =>
    client.models.ProposalVersion.list({
      filter: { entryId: { eq: entryId } },
      nextToken,
    }),
  );
  const reports = (
    await Promise.all(
      versions.map((v) =>
        listAll((nextToken) =>
          client.models.BoardReport.list({
            filter: { versionId: { eq: v.id } },
            nextToken,
          }),
        ),
      ),
    )
  ).flat();
  return versions.sort(byNumber).map((version) => ({
    version,
    report:
      reports
        .filter((r) => r.versionId === version.id)
        .sort(byTime)
        .at(-1) ?? null,
  }));
}
