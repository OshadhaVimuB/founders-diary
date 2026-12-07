import { client } from "@/lib/amplify/data";
import type { Schema } from "@/amplify/data/resource";
import { runIntake, type Entry } from "@/lib/entries/api";
import { check, listAll, byTime } from "@/lib/meetings/api";
import { loadCommitments } from "./derived";

export { loadCommitments };

export type Commitment = Schema["Commitment"]["type"];
export type Rating = "useful" | "wrong" | "known";

export type DiaryReport = {
  id: string;
  meetingId?: string | null;
  verdict?: "go" | "revise" | "kill" | null;
  overallScore?: number | null;
  chairSummary?: string | null;
  dimensionScores?: unknown;
  createdAt: string;
};

export type DiaryVote = {
  meetingId?: string | null;
  seatId: string;
  decision?: "go" | "revise" | "kill" | null;
};

export type DiaryVersion = {
  version: { id: string; versionNumber: number };
  report: DiaryReport | null;
};

export type DiaryEntry = {
  entry: {
    id: string;
    title: string;
    category?: string | null;
    status?: string | null;
    updatedAt: string;
  };
  versions: DiaryVersion[];
};

export type DiaryMeeting = {
  id: string;
  entryId?: string | null;
  stage?: string | null;
};

export type Diary = {
  entries: DiaryEntry[];
  commitments: Commitment[];
  meetings: DiaryMeeting[];
  votes: DiaryVote[];
};

const byNumber = (a: { versionNumber: number }, b: { versionNumber: number }) =>
  a.versionNumber - b.versionNumber;

// Only the fields the dashboard needs, so proposal text is never downloaded
export async function loadDiary(): Promise<Diary> {
  const [entries, versions, reports, meetings, commitments, votes] =
    await Promise.all([
      listAll((nextToken) =>
        client.models.Entry.list({
          selectionSet: ["id", "title", "category", "status", "updatedAt"],
          nextToken,
        }),
      ),
      listAll((nextToken) =>
        client.models.ProposalVersion.list({
          selectionSet: ["id", "entryId", "versionNumber"],
          nextToken,
        }),
      ),
      listAll((nextToken) =>
        client.models.BoardReport.list({
          selectionSet: [
            "id",
            "versionId",
            "meetingId",
            "verdict",
            "overallScore",
            "chairSummary",
            "dimensionScores",
            "createdAt",
          ],
          nextToken,
        }),
      ),
      listAll((nextToken) =>
        client.models.Meeting.list({
          selectionSet: ["id", "entryId", "stage"],
          nextToken,
        }),
      ),
      listAll((nextToken) => client.models.Commitment.list({ nextToken })),
      listAll((nextToken) =>
        client.models.Vote.list({
          selectionSet: ["meetingId", "seatId", "decision"],
          nextToken,
        }),
      ),
    ]);
  const out: DiaryEntry[] = entries
    .map((entry) => ({
      entry,
      versions: versions
        .filter((v) => v.entryId === entry.id)
        .sort(byNumber)
        .map((version) => ({
          version,
          report:
            reports
              .filter((r) => r.versionId === version.id)
              .sort(byTime)
              .at(-1) ?? null,
        })),
    }))
    .sort((a, b) => b.entry.updatedAt.localeCompare(a.entry.updatedAt));
  return { entries: out, commitments, meetings, votes };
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
