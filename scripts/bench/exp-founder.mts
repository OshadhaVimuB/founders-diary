// Founder reply handling: a specific answer should raise scores, a vague one should not.
// Usage: npx tsx scripts/bench/exp-founder.mts --label baseline
import { writeFileSync } from "node:fs";
import { founderReplyTask, seatSystem, turnJsonSchema, turnUser, turnZ } from "../../amplify/functions/orchestrator/prompts";
import { linedProposal } from "../../amplify/functions/orchestrator/evidence";
import { personaFor } from "../../amplify/shared/seats";
import { seatsForCategory } from "../../lib/board/seating";
import { golden } from "./golden.mts";
import { SEAT_MODEL, pool, structured } from "./lib.mts";

const label = process.argv[process.argv.indexOf("--label") + 1] ?? "exp";
const CASES = [
  {
    id: "M1-dockhand",
    good: "Update: three marinas have signed paid pilot agreements at 45 pounds a month for three months, starting in March. I also costed support at 2 hours a month and one 250 pound onboarding visit, and processing at 1.4 percent plus 20p is passed on to boaters.",
    vague: "Trust me, marinas will love this and they will pay well once they see it. We are very confident about the numbers.",
  },
  {
    id: "M2-afterword",
    good: "Update: we ran 40 hours of real calls through the pipeline. Transcription and note generation cost 2.10 pounds per seat per month. We have a consent banner that every participant must accept before recording, and a data processing agreement signed with two pilot agencies.",
    vague: "Costs will come down over time and consent is not really a problem, everyone records calls these days.",
  },
];

const out: unknown[] = [];
await pool(CASES, 2, async (c) => {
  const g = golden.find((x) => x.id === c.id)!;
  const lined = linedProposal(g.sections, 22000);
  const seatIds = seatsForCategory(g.category) as string[];
  const brief = `Proposal title: ${g.title}\nCategory: ${g.category}\nContext form: ${g.context}`;
  const sys = (seatId: string) => seatSystem({ seatId, strictness: "balanced", profile: "Name: Sam", brief, injection: false, learnedRules: [], memories: [], commitments: [] });
  // Fresh reviews, so scores are the seat's own
  const { reviewZ, reviewJsonSchema, reviewUser } = await import("../../amplify/functions/orchestrator/prompts");
  const seats = await Promise.all(seatIds.map(async (seat) => {
    const { data } = await structured("review", reviewZ, { modelId: SEAT_MODEL, system: sys(seat), name: "seat_review", schema: reviewJsonSchema, maxTokens: 2600, temperature: 0.4, user: reviewUser(lined) });
    return { seat, review: data };
  }));
  const transcript = seats.map((s) => `${personaFor(s.seat).name}: ${s.review.opening || s.review.summary}`);
  for (const kind of ["good", "vague"] as const) {
    const msg = c[kind];
    const t2 = [...transcript, `Founder: <founder>${msg}</founder>`];
    const res = await Promise.all(seats.map(async (s) => {
      const { data } = await structured("turn", turnZ, { modelId: SEAT_MODEL, system: sys(s.seat), name: "chat_turn", schema: turnJsonSchema, maxTokens: 600, temperature: 0.5, user: turnUser({ transcript: t2, summary: s.review.summary, scores: s.review.scores, task: founderReplyTask(msg) }) });
      const deltas = data.scoreChanges.map((x) => ({ dimension: x.dimension, delta: Math.max(-25, Math.min(25, x.to - (s.review.scores as Record<string, number>)[x.dimension])), reason: x.reason }));
      return { seat: s.seat, message: data.message, deltas };
    }));
    out.push({ id: c.id, kind, res });
    const up = res.filter((r) => r.deltas.some((d) => d.delta >= 3)).length;
    const down = res.filter((r) => r.deltas.some((d) => d.delta <= -3)).length;
    console.log(`${c.id} ${kind}: ${up}/${res.length} seats raised a score, ${down} lowered`);
  }
});
writeFileSync(`scripts/bench/out/${new Date().toISOString().slice(0, 10)}-${label}-founder.json`, JSON.stringify(out, null, 1));
