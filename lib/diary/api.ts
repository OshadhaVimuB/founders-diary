import { backend, check } from "@/lib/backend/client";
import {
  fromRow,
  fromRows,
  toRow,
  type Commitment,
  type Finding,
  type Report,
  type Version,
} from "@/lib/db/models";
import { runIntake, type Entry } from "@/lib/entries/api";
import { loadCommitments } from "./derived";

export { loadCommitments };
export type { Commitment };

export const byTime = <T extends { createdAt?: string | null }>(a: T, b: T) =>
  (a.createdAt ?? "").localeCompare(b.createdAt ?? "");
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
  const db = backend();
  const [e, v, r, m, c, vo] = await Promise.all([
    db.from("entries").select("id, title, category, status, updated_at"),
    db.from("proposal_versions").select("id, entry_id, version_number"),
    db
      .from("board_reports")
      .select(
        "id, version_id, meeting_id, verdict, overall_score, chair_summary, dimension_scores, created_at",
      ),
    db.from("meetings").select("id, entry_id, stage"),
    db.from("commitments").select("*").order("created_at"),
    db.from("votes").select("meeting_id, seat_id, decision"),
  ]);
  const entries = fromRows<DiaryEntry["entry"]>(check(e));
  const versions = fromRows<{ id: string; entryId: string; versionNumber: number }>(check(v));
  const reports = fromRows<DiaryReport & { versionId: string }>(check(r));
  const meetings = fromRows<DiaryMeeting>(check(m));
  const commitments = fromRows<Commitment>(check(c));
  const votes = fromRows<DiaryVote>(check(vo));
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
    await backend()
      .from("commitments")
      .insert(toRow({ entryId, recommendationId, text, status: "open" }))
      .select()
      .single(),
  );
  return fromRow<Commitment>(made);
}

export async function setCommitmentStatus(
  id: string,
  status: "open" | "kept" | "dropped",
) {
  const row = check(
    await backend().from("commitments").update({ status }).eq("id", id).select().single(),
  );
  return fromRow<Commitment>(row);
}

export async function dropCommitment(id: string) {
  check(await backend().from("commitments").delete().eq("id", id));
}

const ruleSource = (entryId: string, findingId: string) =>
  `entry:${entryId}:finding:${findingId}`;

// Rates a finding; "wrong" also teaches that seat a rule for similar proposals
export async function rateFinding(
  finding: Finding,
  entry: Entry,
  rating: Rating | null,
) {
  const db = backend();
  check(await db.from("findings").update({ rating }).eq("id", finding.id));
  const source = ruleSource(entry.id, finding.id);
  const existing = check(
    await db.from("learned_rules").select("id").eq("source_type", source),
  );
  if (rating !== "wrong") {
    if (existing.length)
      check(await db.from("learned_rules").delete().eq("source_type", source));
    return;
  }
  if (existing.length || !finding.seatId) return;
  const text = finding.text.replace(/\s+/g, " ").trim().slice(0, 240);
  check(
    await db.from("learned_rules").insert(
      toRow({
        seatId: finding.seatId,
        category: entry.category ?? null,
        ruleText: `The founder marked a similar finding as wrong: "${text}". Raise this kind of point only when the proposal clearly supports it.`,
        sourceType: source,
      }),
    ),
  );
}

// Saves a revised proposal as the next version and runs the gap check on it
export async function createRevision(
  entry: Entry,
  value: { html: string; text: string },
) {
  const db = backend();
  const latest = check(
    await db.from("proposal_versions").select("version_number").eq("entry_id", entry.id),
  );
  const next = Math.max(0, ...latest.map((v) => v.version_number)) + 1;
  const version = fromRow<Version>(
    check(
      await db
        .from("proposal_versions")
        .insert(
          toRow({
            entryId: entry.id,
            versionNumber: next,
            sourceType: "text",
            richText: value.html,
            extractedText: value.text,
            wordCount: value.text.split(/\s+/).filter(Boolean).length,
          }),
        )
        .select()
        .single(),
    ),
  );
  check(
    await db
      .from("entries")
      .update({ current_version_id: version.id, status: "gapCheck" })
      .eq("id", entry.id),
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
  const db = backend();
  const versions = fromRows<Version>(
    check(await db.from("proposal_versions").select("*").eq("entry_id", entryId)),
  );
  const reports = versions.length
    ? fromRows<Report>(
        check(
          await db
            .from("board_reports")
            .select("*")
            .in(
              "version_id",
              versions.map((v) => v.id),
            ),
        ),
      )
    : [];
  return versions.sort(byNumber).map((version) => ({
    version,
    report:
      reports
        .filter((r) => r.versionId === version.id)
        .sort(byTime)
        .at(-1) ?? null,
  }));
}
