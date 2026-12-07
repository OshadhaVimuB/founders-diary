import { client } from "@/lib/amplify/data";
import { boardScores, overallScore, toScores, type Dimension, type Scores } from "@/lib/scoring";
import { check } from "@/lib/meetings/api";
import { parseJson } from "@/lib/entries/api";
import type { ReportData } from "@/lib/meetings/report";
import { parseSections, parseDims } from "@/lib/meetings/report";

export type Mode = "chat" | "answer" | "challenge";
export type Change = { dimension: Dimension; from: number; to: number; reason: string };
export type Line = { role: "founder" | "seat"; text: string };
export type Outcome = "defend" | "soften" | "withdraw";
export type Reply = { reply: string; outcome?: Outcome; changes: Change[] };

// The proposal as numbered lines so the seat can quote it
function proposalText(data: ReportData) {
  const sections = parseSections(data.version?.sections);
  const body = sections
    .map((s) => `${s.heading}\n${s.lines.map((l) => `[${l.id}] ${l.text}`).join("\n")}`)
    .join("\n\n");
  return `${data.entry?.title ?? "Proposal"} (${data.entry?.category ?? "other"})\n${body}`.slice(0, 8000);
}

// Seat scores after the debate, falling back to the first review
export function seatScoresOf(data: ReportData): Record<string, Scores> {
  const saved = parseJson<Record<string, unknown>>(data.report.seatScores, {});
  return Object.fromEntries(
    data.reviews.map((r) => [
      r.seatId,
      toScores(saved[r.seatId] ?? parseJson<unknown>(r.scores, {})),
    ]),
  );
}

export async function askBoard(
  data: ReportData,
  o: { mode: Mode; seatId: string; message: string; target?: string; history?: Line[]; scores?: Scores },
): Promise<Reply> {
  const review = data.reviews.find((r) => r.seatId === o.seatId);
  const context = JSON.stringify({
    proposal: proposalText(data),
    strictness: "balanced",
    seatSummary: review?.summary ?? "",
    scores: o.scores ?? seatScoresOf(data)[o.seatId] ?? {},
    target: o.target ?? "",
    history: (o.history ?? []).slice(-8),
  });
  const res = await client.mutations.boardChat({
    mode: o.mode,
    seatId: o.seatId,
    message: o.message,
    context,
  });
  if (res.errors?.length || !res.data) throw new Error("The board could not reply");
  const out = parseJson<Partial<Reply>>(res.data, {});
  return { reply: out.reply ?? "", outcome: out.outcome, changes: out.changes ?? [] };
}

// Saves new seat scores and the recomputed board scores on the report
export async function saveSeatChanges(
  data: ReportData,
  seatScores: Record<string, Scores>,
) {
  const dims = boardScores(seatScores);
  const overall = overallScore(dims, data.entry?.category);
  check(
    await client.models.BoardReport.update({
      id: data.report.id,
      seatScores: JSON.stringify(seatScores),
      dimensionScores: JSON.stringify({ ...parseDims(data.report.dimensionScores), ...dims }),
      overallScore: overall,
    }),
  );
  return { dims, overall };
}

export async function saveChallenge(
  findingId: string,
  seatId: string,
  argument: string,
  reply: Reply,
) {
  check(
    await client.models.Challenge.create({
      findingId,
      seatId,
      founderArgument: argument.slice(0, 1200),
      seatResponse: reply.reply,
      outcome: reply.outcome ?? "defend",
    }),
  );
  if (reply.outcome === "withdraw")
    check(await client.models.Finding.update({ id: findingId, rating: "withdrawn" }));
}
