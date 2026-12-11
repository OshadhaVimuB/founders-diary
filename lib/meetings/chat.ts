import { api, backend, check } from "@/lib/backend/client";
import { boardScores, overallScore, toScores, type Dimension, type Scores } from "@/lib/scoring";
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
  o: {
    mode: Mode;
    seatId: string;
    message: string;
    target?: string;
    history?: Line[];
    scores?: Scores;
    // Chat replies stream in; called with the text so far
    onText?: (text: string) => void;
  },
): Promise<Reply> {
  const review = data.reviews.find((r) => r.seatId === o.seatId);
  const context = {
    proposal: proposalText(data),
    strictness: "balanced",
    seatSummary: review?.summary ?? "",
    scores: o.scores ?? seatScoresOf(data)[o.seatId] ?? {},
    target: o.target ?? "",
    history: (o.history ?? []).slice(-8),
  };
  const body = { mode: o.mode, seatId: o.seatId, message: o.message, context };
  if (o.mode !== "chat") {
    const out = await api<Partial<Reply>>("/api/board-chat", body);
    return { reply: out.reply ?? "", outcome: out.outcome, changes: out.changes ?? [] };
  }
  // Streamed reply (Gen 3 response streaming)
  const res = await fetch("/api/board-chat", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok || !res.body) throw new Error("The board could not reply");
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let text = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    text += value;
    o.onText?.(text);
  }
  if (!text.trim()) throw new Error("The board could not reply");
  return { reply: text.trim(), changes: [] };
}

// Saves new seat scores and the recomputed board scores on the report
export async function saveSeatChanges(
  data: ReportData,
  seatScores: Record<string, Scores>,
) {
  const dims = boardScores(seatScores);
  const overall = overallScore(dims, data.entry?.category);
  check(
    await backend()
      .from("board_reports")
      .update({
        seat_scores: seatScores,
        dimension_scores: { ...parseDims(data.report.dimensionScores), ...dims },
        overall_score: overall,
      })
      .eq("id", data.report.id),
  );
  return { dims, overall };
}

export async function saveChallenge(
  findingId: string,
  seatId: string,
  argument: string,
  reply: Reply,
) {
  const db = backend();
  check(
    await db.from("challenges").insert({
      finding_id: findingId,
      seat_id: seatId,
      founder_argument: argument.slice(0, 1200),
      seat_response: reply.reply,
      outcome: reply.outcome ?? "defend",
    }),
  );
  if (reply.outcome === "withdraw")
    check(await db.from("findings").update({ rating: "withdrawn" }).eq("id", findingId));
}
