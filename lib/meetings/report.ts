import { client } from "@/lib/amplify/data";
import type { Schema } from "@/amplify/data/resource";
import { parseJson, type Entry, type Version } from "@/lib/entries/api";
import { check, listAll, type Meeting, type Report } from "./api";
import type { Dimension } from "@/lib/scoring";

export type Finding = Schema["Finding"]["type"];
export type SeatReview = Schema["SeatReview"]["type"];
export type Vote = Schema["Vote"]["type"];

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
  const meeting = check(await client.models.Meeting.get({ id: meetingId }));
  if (!meeting) return null;
  const [reports, reviews, votes, notes] = await Promise.all([
    listAll((nextToken) =>
      client.models.BoardReport.list({
        filter: { meetingId: { eq: meetingId } },
        nextToken,
      }),
    ),
    listAll((nextToken) =>
      client.models.SeatReview.list({
        filter: { meetingId: { eq: meetingId } },
        nextToken,
      }),
    ),
    listAll((nextToken) =>
      client.models.Vote.list({
        filter: { meetingId: { eq: meetingId } },
        nextToken,
      }),
    ),
    listAll((nextToken) =>
      client.models.DebateMessage.list({
        filter: { meetingId: { eq: meetingId }, kind: { eq: "memory" } },
        nextToken,
      }),
    ),
  ]);
  const report = reports[0];
  if (!report) return null;
  const [findings, version] = await Promise.all([
    listAll((nextToken) =>
      client.models.Finding.list({
        filter: { reportId: { eq: report.id } },
        nextToken,
      }),
    ),
    client.models.ProposalVersion.get({ id: meeting.versionId }).then(check),
  ]);
  const entry = version
    ? await client.models.Entry.get({ id: version.entryId }).then(check)
    : null;
  const memory = notes
    .sort((a, b) => (a.turn ?? 0) - (b.turn ?? 0))
    .map((n) => n.content);
  return { meeting, report, entry, version, reviews, votes, findings, memory };
}
