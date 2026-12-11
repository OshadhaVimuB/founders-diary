import { backend, check } from "@/lib/backend/client";
import { fromRow, fromRows } from "@/lib/db/models";
import type { Finding, SeatReview, Vote } from "@/lib/db/models";
import { parseJson, type Entry, type Version } from "@/lib/entries/api";
import type { Meeting, Report } from "./api";
import type { Dimension } from "@/lib/scoring";

export type { Finding, SeatReview, Vote };

export type Evidence = { lineId: string; quote: string; verified: boolean };
export type Line = { id: string; text: string };
export type Section = { id: string; heading: string; lines: Line[] };

export type Point = { text: string; evidence?: Evidence | null };
export type Risk = Point & {
  title: string;
  likelihood: number;
  impact: number;
  mitigation?: string;
};
export type Issue = Point & { severity: "critical" | "major" | "minor" };
export type Question = { text: string; why?: string };
export type Rec = { text: string; impact: string; effort: string };

export type ReportData = {
  meeting: Meeting;
  report: Report;
  entry: Entry | null;
  version: Version | null;
  reviews: SeatReview[];
  votes: Vote[];
  findings: Finding[];
  // What the board recalled and the commitment check, as chat text
  memory: string[];
};

const arr = <T>(v: unknown) => {
  const out = parseJson<unknown>(v, []);
  return Array.isArray(out) ? (out as T[]) : [];
};

export const parseEvidence = (v: unknown) =>
  parseJson<Evidence | null>(v, null);
export const parseSections = (v: unknown) => arr<Section>(v);
export const parseRisks = (v: unknown) => arr<Risk>(v);
export const parseIssues = (v: unknown) => arr<Issue>(v);
export const parseQuestions = (v: unknown) => arr<Question>(v);
export const parseRecs = (v: unknown) => arr<Rec>(v);
export const parseDims = (v: unknown) =>
  parseJson<Partial<Record<Dimension, number>>>(v, {});

// Everything the report page shows, found from the meeting id
export async function loadReportData(
  meetingId: string,
): Promise<ReportData | null> {
  const db = backend();
  const m = check(
    await db.from("meetings").select("*").eq("id", meetingId).maybeSingle(),
  );
  if (!m) return null;
  const meeting = fromRow<Meeting>(m);
  const [reports, reviews, votes, notes, v] = await Promise.all([
    db.from("board_reports").select("*").eq("meeting_id", meetingId).limit(1),
    db.from("seat_reviews").select("*").eq("meeting_id", meetingId),
    db.from("votes").select("*").eq("meeting_id", meetingId),
    db
      .from("debate_messages")
      .select("content")
      .eq("meeting_id", meetingId)
      .eq("kind", "memory")
      .order("seq"),
    db.from("proposal_versions").select("*").eq("id", meeting.versionId).maybeSingle(),
  ]);
  const report = fromRows<Report>(check(reports))[0];
  if (!report) return null;
  const versionRow = check(v);
  const version = versionRow ? fromRow<Version>(versionRow) : null;
  const [findings, e] = await Promise.all([
    db.from("findings").select("*").eq("report_id", report.id),
    version
      ? db.from("entries").select("*").eq("id", version.entryId).maybeSingle()
      : Promise.resolve(null),
  ]);
  const entryRow = e ? check(e) : null;
  return {
    meeting,
    report,
    entry: entryRow ? fromRow<Entry>(entryRow) : null,
    version,
    reviews: fromRows<SeatReview>(check(reviews)),
    votes: fromRows<Vote>(check(votes)),
    findings: fromRows<Finding>(check(findings)),
    memory: check(notes).map((n) => n.content),
  };
}
