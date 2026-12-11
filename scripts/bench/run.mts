// Offline board meeting: real prompts and schemas, no database. Usage:
// npx tsx scripts/bench/run.mts --label baseline --reps 3 [--only M1-dockhand,K1-picksai] [--strict balanced]
import { mkdirSync, writeFileSync } from "node:fs";
import { chairProblems, repeatedLine, reviewProblems } from "../../amplify/functions/orchestrator/quality";
import {
  briefJsonSchema, briefSystem, briefUser, briefZ, chairFixNote, criticJsonSchema, criticSystem, criticUser, criticZ,
  formatBrief, reviewNotes, reviseNote,
  chairJsonSchema, chairSeatLine, chairSystem, chairUser, chairZ, debateSteps,
  reviewJsonSchema, reviewUser, reviewZ, seatSystem, turnJsonSchema, turnUser, turnZ,
  voteJsonSchema, voteUser, voteZ,
} from "../../amplify/functions/orchestrator/prompts";
import { linedProposal, looksLikeInjection, verifyEvidence } from "../../amplify/functions/orchestrator/evidence";
import { inLane, laneScores, personaFor } from "../../amplify/shared/seats";
import { seatsForCategory } from "../../lib/board/seating";
import { boardScores, clampScore, findDisagreements, overallScore, seatAverage, type Scores } from "../../lib/scoring";
import { golden } from "./golden.mts";
import { CHAIR_MODEL, SEAT_MODEL, pool, stageMs, stageUsage, structured } from "./lib.mts";

const arg = (k: string, d?: string) => {
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 ? process.argv[i + 1] : d;
};
const label = arg("label", "run")!;
const reps = Number(arg("reps", "1"));
const only = arg("only")?.split(",");
const strictness = arg("strict", "balanced")!;
const conc = Number(arg("conc", "6"));

const PROFILE = [
  "Name: Sam",
  "Role: founder; stage: varies by proposal; sector: varies",
  "Team size: see proposal; roles covered: tech",
  "Goals: build something people pay for",
].join("\n");

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

export async function meeting(g: (typeof golden)[number], rep: number, strict = strictness) {
  const lined = linedProposal(g.sections, 22000);
  const lines = new Map(g.sections.flatMap((s) => s.lines.map((l) => [l.id, l.text] as const)));
  const raw = [...lines.values()].join("\n");
  const injection = looksLikeInjection(raw);
  const brief = [
    `Proposal title: ${g.title}`,
    `Category: ${g.category}`,
    `Context form: ${g.context} (the budget is the founder's own funding, not revenue)`,
  ].join("\n");
  const seatIds = seatsForCategory(g.category) as string[];
  // Idea brief shared by every seat, as in production
  let idea = "";
  try {
    const { data: b } = await structured("brief", briefZ, {
      modelId: CHAIR_MODEL, system: briefSystem, name: "idea_brief", schema: briefJsonSchema,
      maxTokens: 2500, temperature: 0.2, user: briefUser(brief, lined),
    });
    idea = formatBrief(b, b.numbers.filter((n) => verifyEvidence(lines, n.evidence, n.quote)?.verified).map((n) => n.fact));
  } catch {
    /* brief failed */
  }
  const system = (seatId: string) =>
    seatSystem({ seatId, strictness: strict, profile: PROFILE, brief, injection, learnedRules: [], memories: [], commitments: [], idea });

  const transcript: string[] = [];
  const seats: Record<string, { review: ReturnType<typeof reviewZ.parse>; scores: Scores; initial: Scores; cites: { ok: number; total: number }; retried: boolean }> = {};

  // Reviews in parallel
  await Promise.all(
    seatIds.map(async (seat) => {
      const args = {
        modelId: SEAT_MODEL, system: system(seat), name: "seat_review", schema: reviewJsonSchema,
        maxTokens: 4000, temperature: 0.4, user: reviewUser(lined),
      };
      const first = await structured("review", reviewZ, args);
      let r = first.data;
      const retried = first.retried;
      // Code checks plus critic, then one revision, as in production
      const check = (x: typeof r) => reviewProblems(x, { lines, proposalText: lined, answered: [] });
      let problems = check(r);
      try {
        const { data: c } = await structured("critic", criticZ, {
          modelId: CHAIR_MODEL, system: criticSystem, name: "review_check", schema: criticJsonSchema,
          maxTokens: 1500, temperature: 0.1,
          user: criticUser({ seat: `${personaFor(seat).name} (${personaFor(seat).role})`, idea: idea || "not available", proposal: lined, review: r }),
        });
        problems = [...problems, ...c.problems.map((p) => (p.item ? `${p.item}: ${p.problem}` : p.problem))].slice(0, 8);
      } catch {
        /* critic failed */
      }
      if (problems.length) {
        const fixed = await structured("revise", reviewZ, { ...args, user: args.user + reviseNote(problems, r) }).catch(() => null);
        if (fixed && check(fixed.data).length <= check(r).length) r = fixed.data;
      }
      const items = [...r.strengths, ...r.weaknesses, ...r.opportunities, ...r.threats, ...r.risks, ...r.issues];
      let ok = 0, total = 0;
      for (const it of items) {
        if (!it.evidence && !it.quote) continue;
        total += 1;
        if (verifyEvidence(lines, it.evidence, it.quote)?.verified) ok += 1;
      }
      const scores = r.scores as Scores;
      seats[seat] = { review: r, scores, initial: { ...scores }, cites: { ok, total }, retried };
    }),
  );
  for (const id of seatIds) transcript.push(`${personaFor(id).name}: ${seats[id].review.opening || seats[id].review.summary}`);

  // Debate: same agenda rule as production
  const agenda = findDisagreements(Object.fromEntries(seatIds.map((id) => [id, seats[id].scores])));
  const debate: { seat: string; topic: string; text: string; changes: { dimension: string; from: number; to: number; reason: string }[]; retried: boolean }[] = [];
  let turnNo = 0;
  for (const topic of agenda) {
    const others = seatIds.filter((s) => s !== topic.high && s !== topic.low);
    transcript.push(`Moderator: ${topic.dimension}: ${personaFor(topic.high).name} scored ${topic.highScore}, ${personaFor(topic.low).name} scored ${topic.lowScore}.`);
    for (const step of debateSteps(topic, others, turnNo)) {
      const s = seats[step.seat];
      try {
        let { data: t } = await structured("turn", turnZ, {
          modelId: SEAT_MODEL, system: system(step.seat), name: "chat_turn", schema: turnJsonSchema,
          maxTokens: 1200, temperature: 0.5,
          user: turnUser({ transcript, summary: s.review.summary, notes: reviewNotes(s.review), scores: s.scores, task: step.task }),
        });
        const repeat = repeatedLine(t.message, transcript);
        if (repeat) {
          const again = await structured("turn", turnZ, {
            modelId: SEAT_MODEL, system: system(step.seat), name: "chat_turn", schema: turnJsonSchema,
            maxTokens: 1200, temperature: 0.5,
            user: turnUser({ transcript, summary: s.review.summary, notes: reviewNotes(s.review), scores: s.scores, task: `${step.task}\nYour draft repeated this earlier line: "${repeat.slice(0, 200)}". Make a different point, bring a new fact, or concede.` }),
          }).catch(() => null);
          if (again) t = again.data;
        }
        const changes = [];
        for (const c of t.scoreChanges) {
          if (!inLane(step.seat, c.dimension)) continue;
          const from = s.scores[c.dimension];
          const to = clampScore(Math.max(from - 25, Math.min(from + 25, c.to)));
          if (to === from) continue;
          s.scores = { ...s.scores, [c.dimension]: to };
          changes.push({ dimension: c.dimension, from, to, reason: c.reason });
        }
        transcript.push(`${personaFor(step.seat).name}: ${t.message}`);
        debate.push({ seat: step.seat, topic: topic.dimension, text: t.message, changes, retried: false });
      } catch {
        debate.push({ seat: step.seat, topic: topic.dimension, text: "", changes: [], retried: true });
      }
      turnNo += 1;
    }
  }
  transcript.push("Moderator: Debate closed. Each seat now votes Go, Revise or Kill.");

  // Votes in parallel
  const votes = (
    await Promise.all(
      seatIds.map(async (seat) => {
        try {
          const { data: v, retried } = await structured("vote", voteZ, {
            modelId: SEAT_MODEL, system: system(seat), name: "vote", schema: voteJsonSchema,
            maxTokens: 900, temperature: 0.2,
            user: voteUser({ transcript, summary: seats[seat].review.summary, scores: seats[seat].scores }),
          });
          seats[seat].scores = laneScores(seat, seats[seat].scores, v.scores as Scores);
          return { seat, decision: v.decision, reason: v.reason, retried };
        } catch {
          return null;
        }
      }),
    )
  ).filter((v): v is NonNullable<typeof v> => !!v);

  // Chair
  const bySeat = Object.fromEntries(seatIds.map((id) => [id, seats[id].scores]));
  const dims = boardScores(bySeat);
  const overall = overallScore(dims, g.category);
  const seatLines = seatIds
    .map((id) => chairSeatLine(id, seatAverage(seats[id].scores), votes.find((x) => x.seat === id), seats[id].review.summary, seats[id].review.recommendations.map((r) => r.text)))
    .join("\n\n");
  let chair: ReturnType<typeof chairZ.parse> | null = null;
  let chairRetried = false;
  try {
    const args = {
      modelId: CHAIR_MODEL, system: chairSystem, name: "chair_verdict", schema: chairJsonSchema,
      maxTokens: 3000, temperature: 0.3,
      user: chairUser({ title: clean(g.title), category: g.category, dims, overall, seatLines, founderCount: 0, agenda, transcript, idea }),
    };
    const out = await structured("chair", chairZ, args);
    chair = out.data;
    chairRetried = out.retried;
    const problems = chairProblems(chair);
    if (problems.length) {
      const fixed = await structured("chair", chairZ, { ...args, user: args.user + chairFixNote(problems) }).catch(() => null);
      if (fixed && chairProblems(fixed.data).length < problems.length) chair = fixed.data;
    }
  } catch {
    /* chair failed */
  }

  return {
    id: g.id, tier: g.tier, category: g.category, rep, strictness: strict, seatIds, injection,
    expect: { verdict: g.verdict, overall: g.overall, flags: g.flags },
    seats: Object.fromEntries(seatIds.map((id) => [id, { ...seats[id], review: seats[id].review }])),
    agenda: agenda.map((a) => ({ dimension: a.dimension, high: a.high, low: a.low, highScore: a.highScore, lowScore: a.lowScore })),
    debate, votes, dims, overall, chair, chairRetried,
  };
}

async function main() {
  const set = golden.filter((g) => !only || only.includes(g.id));
  const jobs = set.flatMap((g) => Array.from({ length: reps }, (_, r) => ({ g, r })));
  console.log(`${label}: ${jobs.length} meetings (${set.length} proposals x ${reps}), seat ${SEAT_MODEL}, chair ${CHAIR_MODEL}, strictness ${strictness}`);
  const t0 = Date.now();
  const results = await pool(jobs, Math.max(1, Math.floor(conc / 3)), async ({ g, r }) => {
    try {
      const m = await meeting(g, r);
      console.log(`  done ${g.id} #${r}: overall ${m.overall}, chair ${m.chair?.verdict ?? "FAILED"}, votes ${m.votes.map((v) => v.decision[0]).join("")}`);
      return m;
    } catch (e) {
      console.log(`  FAILED ${g.id} #${r}: ${String(e).slice(0, 160)}`);
      return null;
    }
  });
  mkdirSync("scripts/bench/out", { recursive: true });
  const file = `scripts/bench/out/${new Date().toISOString().slice(0, 10)}-${label}.json`;
  writeFileSync(file, JSON.stringify({ label, seatModel: SEAT_MODEL, chairModel: CHAIR_MODEL, strictness, usage: stageUsage, ms: Object.fromEntries(Object.entries(stageMs).map(([k, a]) => [k, Math.round(a.reduce((x, y) => x + y, 0) / a.length)])), runs: results.filter(Boolean) }, null, 1));
  console.log(`saved ${file} in ${Math.round((Date.now() - t0) / 1000)}s`);
  console.log("usage", JSON.stringify(stageUsage));
}

if (process.argv[1]?.endsWith("run.mts")) await main();
