import "server-only";
import type { z } from "zod";
import { adminDb } from "@/lib/backend/server";
import { revealMs } from "@/lib/meetings/pace";
import {
  boardScores,
  clampScore,
  dimensionLabel,
  findDisagreements,
  overallScore,
  seatAverage,
  settleVerdict,
  type Disagreement,
  type Scores,
} from "@/lib/scoring";
import { callTool, newUsage, type Usage } from "@/lib/server/ai/converse";
import { embed } from "@/lib/server/ai/embed";
import {
  linedProposal,
  looksLikeInjection,
  verifyEvidence,
  type Section,
} from "@/lib/server/ai/evidence";
import { MODELS } from "@/lib/server/ai/models";
import { inLane, laneScores, personaFor } from "@/lib/server/ai/personas";
import {
  answerTask,
  briefJsonSchema,
  briefSystem,
  briefUser,
  briefZ,
  chairFixNote,
  chairJsonSchema,
  chairSeatLine,
  chairSystem,
  chairUser,
  chairZ,
  commitmentCheckJsonSchema,
  commitmentCheckSystem,
  commitmentCheckZ,
  criticJsonSchema,
  criticSystem,
  criticUser,
  criticZ,
  debateSteps,
  formatBrief,
  founderReplyTask,
  profileUpdateJsonSchema,
  profileUpdateSystem,
  profileUpdateZ,
  reviewJsonSchema,
  reviewNotes,
  reviewUser,
  reviewZ,
  reviseNote,
  seatSystem,
  turnJsonSchema,
  turnUser,
  turnZ,
  voteJsonSchema,
  voteUser,
  voteZ,
  type Review,
  type Turn,
} from "@/lib/server/ai/prompts";
import { chairProblems, repeatedLine, reviewProblems, similarity } from "@/lib/server/ai/quality";

const SMALL = MODELS.small;
const STRONG = MODELS.strong;
const MAX_FOUNDER_MESSAGES = 20;
const PROPOSAL_CHARS = 22_000;
const TOKEN_BUDGET = 200_000;
// Tokens kept back for votes and the chair
const FINAL_TOKENS = 45_000;
const PARTICIPANT_WAIT_MS = 75_000;
const QA_WAIT_MS = 90_000;
const QA_QUESTIONS = 4;
const CHAIR_WAIT_MS = 60_000;
// How far the board may run ahead of what the founder has seen typed
const LEAD_MS = 25_000;
// Work done in one step request, well inside Gen 3's 60 s limit
const STEP_BUDGET_MS = 25_000;
const LEASE_MS = 55_000;
// After this the board stops discussing and votes
const MAX_MEETING_MS = 40 * 60_000;
const MAX_ERRORS = 3;

type Db = ReturnType<typeof adminDb>;
type Row = Record<string, unknown>;
type MeetingRow = {
  id: string;
  owner_id: string;
  version_id: string;
  entry_id: string | null;
  mode: string | null;
  state: string | null;
  stage: string | null;
  next_topic: string | null;
  run_state: unknown;
  lease_until: string | null;
  wait_until: string | null;
  step_count: number;
  created_at: string;
};

type SeatState = { reviewId: string; review: Review; scores: Scores };
type Question = { seat: string; text: string; why: string; stakes: number };
type Phase =
  | "init"
  | "brief"
  | "reviews"
  | "critique"
  | "corrections"
  | "questions"
  | "debate"
  | "askFounder"
  | "votes"
  | "chair"
  | "wrapup"
  | "done";
type Pending =
  | { kind: "answer"; seat: string; q: string; left: number }
  | { kind: "debateQ" }
  | { kind: "chairPick" };
type AgendaItem = Disagreement & { status: "open" | "done" };

// Everything a meeting needs from the database, loaded once at the start
type Ctx = {
  versionId: string;
  versionNumber: number;
  entryId: string;
  entryTitle: string;
  category: string | null;
  proposal: string;
  lines: [string, string][];
  brief: string;
  profile: string;
  profileId: string | null;
  strictness: string;
  injection: boolean;
  rules: Record<string, string[]>;
  memories: string[];
  commitments: { id: string; text: string }[];
  gaps: { question?: string; answer?: string }[];
};

export type RunState = {
  phase: Phase;
  ctx: Ctx;
  usage: Usage;
  turn: number;
  transcript: string[];
  seats: Record<string, SeatState>;
  drafts: Record<string, Review>;
  seatIds: string[];
  handled: string[];
  founderCount: number;
  lastQuestionSeat: string | null;
  lastQuestion: string;
  lastSpeaker: string | null;
  idea: string;
  answers: { q: string; a: string }[];
  asked: string[];
  agenda: AgendaItem[] | null;
  questions: Question[] | null;
  qIndex: number;
  topic: { id: string; steps: { seat: string; task: string }[]; i: number; askedHere: boolean } | null;
  pending: Pending | null;
  waitUntil: number;
  revealEnd: number;
  votes: { seat: string; decision: string; reason: string }[];
  reportId: string | null;
  errors: number;
};

const clean = (s: string) => s.replace(/[<>]/g, "");

const parse = <T>(v: unknown, fallback: T): T => {
  let out: unknown = v ?? fallback;
  try {
    for (let i = 0; i < 2 && typeof out === "string"; i++) out = JSON.parse(out);
  } catch {
    return fallback;
  }
  return (out ?? fallback) as T;
};

type Checked<T> = T extends unknown[] | null ? NonNullable<T> : T;
const ok = <T>(res: { data: T; error: { message: string } | null }): Checked<T> => {
  if (res.error) throw new Error(res.error.message);
  return (res.data ?? (Array.isArray(res.data) ? [] : res.data)) as Checked<T>;
};

// Calls a model, validates with zod, retries once with the error
async function structured<T extends z.ZodType>(
  zod: T,
  args: Parameters<typeof callTool>[0],
): Promise<z.infer<T>> {
  const first = await callTool(args);
  const parsed = zod.safeParse(first);
  if (parsed.success) return parsed.data;
  const retry = await callTool({
    ...args,
    user: `${args.user}\n\nYour last reply failed validation: ${parsed.error.issues
      .slice(0, 3)
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ")}. Reply again with every required field.`,
  });
  return zod.parse(retry);
}

function profileText(p: Row | null) {
  if (!p) return "No profile yet.";
  const g = (k: string) => (p[k] as string | number | null | undefined) ?? null;
  const list = (k: string) =>
    ((p[k] as (string | null)[] | null) ?? []).filter(Boolean).join(", ") || "not given";
  const blind = parse<{ text?: string }[]>(p.blind_spots, [])
    .map((b) => b.text)
    .filter(Boolean);
  return clean(
    [
      `Name: ${g("name") ?? "not given"}`,
      `Role: ${g("role") ?? "not given"}; stage: ${g("company_stage") ?? "not given"}; sector: ${g("sector") ?? "not given"}`,
      `Team size: ${g("team_size") ?? "not given"}; roles covered: ${list("team_roles_covered")}`,
      `Experience: ${g("experience_years") ?? "?"} years${p.is_repeat_founder ? ", repeat founder" : ""}`,
      `Goals: ${list("goals")}; main challenge: ${g("main_challenge") ?? "not given"}`,
      `Strengths: ${list("strengths")}`,
      `Blind spots (hypotheses): ${blind.join(", ") || "none yet"}`,
      p.summary ? `Summary: ${p.summary}` : "",
    ]
      .filter(Boolean)
      .join("\n"),
  );
}

class Run {
  lines: Map<string, string>;
  constructor(
    public db: Db,
    public m: MeetingRow,
    public s: RunState,
  ) {
    this.lines = new Map(s.ctx.lines);
  }

  get budgetLeft() {
    return TOKEN_BUDGET - this.s.usage.input - this.s.usage.output;
  }

  get owner() {
    return this.m.owner_id;
  }

  prompt(seatId: string) {
    const c = this.s.ctx;
    return seatSystem({
      seatId,
      idea: this.s.idea,
      strictness: c.strictness,
      profile: c.profile,
      brief: c.brief,
      injection: c.injection,
      learnedRules: c.rules[seatId] ?? [],
      memories: c.memories,
      commitments: c.commitments.map((x) => x.text),
    });
  }

  async setMeeting(patch: Row) {
    ok(await this.db.from("meetings").update(patch as never).eq("id", this.m.id));
    Object.assign(this.m, patch);
  }

  async post(msg: {
    authorType: "seat" | "moderator";
    content: string;
    kind?: string;
    seatId?: string;
    topic?: string;
    replyToId?: string;
    reaction?: string;
    scoreChanges?: unknown;
  }) {
    this.s.turn += 1;
    const who = msg.authorType === "seat" ? personaFor(msg.seatId ?? "").name : "Moderator";
    // The brief already sits in every seat's system prompt
    if (msg.kind !== "brief") this.s.transcript.push(`${who}: ${msg.content}`);
    const typed = msg.authorType === "seat" && msg.kind !== "chair";
    this.s.revealEnd = Math.max(Date.now(), this.s.revealEnd) + (typed ? revealMs(msg.content) : 600);
    ok(
      await this.db.from("debate_messages").insert({
        owner_id: this.owner,
        meeting_id: this.m.id,
        version_id: this.m.version_id,
        turn: this.s.turn,
        author_type: msg.authorType,
        kind: msg.kind ?? null,
        seat_id: msg.seatId ?? null,
        topic: msg.topic ?? null,
        reply_to_id: msg.replyToId ?? null,
        reaction: msg.reaction ?? null,
        score_changes: (msg.scoreChanges ?? null) as never,
        content: msg.content,
      }),
    );
  }

  async founderMessages() {
    const rows = ok(
      await this.db
        .from("debate_messages")
        .select("id, content, mentions")
        .eq("meeting_id", this.m.id)
        .eq("author_type", "founder")
        .order("seq"),
    );
    const done = new Set(this.s.handled);
    return rows.filter((r) => !done.has(r.id));
  }

  pickResponders(m: { content: string; mentions: string[] | null }): string[] {
    const ids = this.s.seatIds;
    const mentioned = (m.mentions ?? []).filter((x) => ids.includes(x)).slice(0, 2);
    if (mentioned.length) return mentioned;
    if (this.s.lastQuestionSeat) return [this.s.lastQuestionSeat];
    const t = m.content.toLowerCase();
    const topics: [RegExp, string][] = [
      [/pric|cost|margin|revenue|budget|runway|cash|£|\$|€|profit/, "cfo"],
      [/build|tech|stack|ai\b|model|api|engineer|integrat|security/, "cto"],
      [/gdpr|legal|privacy|consent|contract|licen|regulat|compliance/, "legal"],
      [/market|competit|position|channel|brand|acquisition|marketing/, "cmo"],
      [/customer|user|pain|would pay|onboard/, "customer"],
      [/raise|investor|valuation|moat|scale|exit/, "investor"],
    ];
    const hit = topics.find(([r, s]) => r.test(t) && ids.includes(s));
    if (hit) return [hit[1]];
    return [this.s.lastSpeaker ?? ids[0]];
  }

  // Counts a founder message; false once the meeting has taken all it can
  async accept(m: { id: string; content: string }) {
    this.s.handled.push(m.id);
    this.s.founderCount += 1;
    this.s.transcript.push(`Founder: <founder>${clean(m.content)}</founder>`);
    if (this.s.founderCount <= MAX_FOUNDER_MESSAGES) return true;
    if (this.s.founderCount === MAX_FOUNDER_MESSAGES + 1)
      await this.post({
        authorType: "moderator",
        kind: "system",
        content:
          "The board has taken all the questions it can in this meeting. Bring the rest to the next version.",
      });
    return false;
  }

  // Seats reply to anything the founder said unprompted
  async answerFounder() {
    for (const m of await this.founderMessages()) {
      if (!(await this.accept(m))) continue;
      const text = clean(m.content);
      for (const seat of this.pickResponders(m)) {
        const answering = seat === this.s.lastQuestionSeat && this.s.lastQuestion;
        if (answering) this.s.answers.push({ q: this.s.lastQuestion, a: text });
        await this.seatTurn(seat, {
          kind: "reply",
          replyToId: m.id,
          task: answering ? answerTask(this.s.lastQuestion, text, false) : founderReplyTask(text),
        });
      }
      this.s.lastQuestionSeat = null;
      this.s.lastQuestion = "";
    }
  }

  applyChanges(seat: string, turn: Turn) {
    const st = this.s.seats[seat];
    if (!st) return [];
    const changes = [];
    for (const c of turn.scoreChanges) {
      if (!inLane(seat, c.dimension)) continue;
      const from = st.scores[c.dimension];
      const to = clampScore(Math.max(from - 25, Math.min(from + 25, c.to)));
      if (to === from) continue;
      st.scores = { ...st.scores, [c.dimension]: to };
      changes.push({ dimension: c.dimension, from, to, reason: c.reason });
    }
    return changes;
  }

  async seatTurn(
    seat: string,
    o: {
      kind: string;
      task: string;
      topic?: string;
      replyToId?: string;
      allowQuestion?: boolean;
      questionKind?: string;
    },
  ) {
    const st = this.s.seats[seat];
    if (!st) return null;
    await this.setMeeting({ current_speaker: seat });
    const call = (task: string) =>
      structured(turnZ, {
        modelId: SMALL,
        system: this.prompt(seat),
        name: "chat_turn",
        schema: turnJsonSchema,
        maxTokens: 1200,
        temperature: 0.5,
        usage: this.s.usage,
        user: turnUser({
          transcript: this.s.transcript,
          summary: st.review.summary,
          notes: reviewNotes(st.review),
          scores: st.scores,
          task,
          allowQuestion: o.allowQuestion,
        }),
      });
    let turn: Turn;
    try {
      turn = await call(o.task);
      // One retry when the turn only repeats an earlier line
      const repeat = repeatedLine(turn.message, this.s.transcript);
      if (repeat && this.budgetLeft > FINAL_TOKENS + 10_000)
        turn = await call(
          `${o.task}\nYour draft repeated this earlier line: "${repeat.slice(0, 200)}". Make a different point, bring a new fact, or concede.`,
        ).catch(() => turn);
    } catch {
      await this.setMeeting({ current_speaker: null });
      return null;
    }
    const changes = this.applyChanges(seat, turn);
    const question = o.allowQuestion ? turn.questionForFounder : "";
    const content = question ? `${turn.message}\n\n${question}` : turn.message;
    await this.post({
      authorType: "seat",
      seatId: seat,
      kind: question ? (o.questionKind ?? "question") : o.kind,
      topic: o.topic,
      replyToId: o.replyToId,
      content,
      scoreChanges: changes.length ? changes : undefined,
    });
    this.s.lastSpeaker = seat;
    if (question) {
      this.s.lastQuestionSeat = seat;
      this.s.lastQuestion = question;
    }
    if (changes.length)
      await this.db.from("seat_reviews").update({ scores: st.scores }).eq("id", st.reviewId);
    await this.setMeeting({ current_speaker: null });
    return { question };
  }

  // Asks one question; the answer is awaited across steps
  async ask(q: Question, followUps: number) {
    this.s.asked.push(q.text);
    await this.post({
      authorType: "seat",
      seatId: q.seat,
      kind: "question",
      content: q.why ? `${q.text}\n\n${q.why}` : q.text,
    });
    if (this.m.mode === "observer") return;
    this.wait({ kind: "answer", seat: q.seat, q: q.text, left: followUps }, QA_WAIT_MS);
  }

  // Founder waits are counted from when they can read the question
  wait(p: Pending, ms: number) {
    this.s.pending = p;
    this.s.waitUntil = Math.max(Date.now(), this.s.revealEnd) + ms;
  }

  pickQuestions(max: number): Question[] {
    const all = Object.entries(this.s.seats)
      .flatMap(([seat, st]) =>
        st.review.questions.map((q) => ({ seat, text: q.text, why: q.why, stakes: q.stakes })),
      )
      .sort((a, b) => b.stakes - a.stakes);
    const out: Question[] = [];
    for (const q of all) {
      if (out.length >= max) break;
      if (out.some((x) => x.seat === q.seat)) continue;
      const seen = [...this.s.asked, ...out.map((x) => x.text)];
      if (seen.some((t) => similarity(t, q.text) > 0.45)) continue;
      out.push(q);
    }
    return out;
  }
}

// ---------- Phases ----------

async function init(run: Run) {
  const db = run.db;
  const owner = run.owner;
  const version = ok(
    await db.from("proposal_versions").select("*").eq("id", run.m.version_id).maybeSingle(),
  );
  if (!version) throw new FatalError("The proposal for this meeting is missing.");
  const entry = ok(await db.from("entries").select("*").eq("id", version.entry_id).maybeSingle());
  if (!entry) throw new FatalError("The entry for this meeting is missing.");
  const [config, profile, rules, commitments] = await Promise.all([
    db.from("board_configs").select("*").eq("entry_id", entry.id).maybeSingle().then(ok),
    db
      .from("founder_profiles")
      .select("*")
      .eq("owner_id", owner)
      .eq("onboarding_completed", true)
      .maybeSingle()
      .then(ok),
    db.from("learned_rules").select("*").eq("owner_id", owner).then(ok),
    db
      .from("commitments")
      .select("id, text")
      .eq("entry_id", entry.id)
      .eq("status", "open")
      .limit(8)
      .then(ok),
  ]);
  const seatIds = (config?.seats ?? []).filter(Boolean).slice(0, 7);
  if (!seatIds.length) throw new FatalError("This entry has no board seats.");

  const sections = parse<Section[]>(version.sections, []);
  const text = version.extracted_text ?? "";
  const injection = looksLikeInjection(text);
  const lined = sections.length ? linedProposal(sections, PROPOSAL_CHARS) : text.slice(0, PROPOSAL_CHARS);
  const proposal = clean(
    version.summary && text.length > PROPOSAL_CHARS
      ? `Summary of the full document:\n${version.summary}\n\nNumbered text:\n${lined}`
      : lined,
  );
  const context = parse<Record<string, string>>(entry.context_form, {});
  const gaps = parse<{ question?: string; answer?: string }[]>(version.gaps, []).filter((g) =>
    g.answer?.trim(),
  );
  const brief = [
    `Proposal title: ${clean(entry.title)}`,
    `Category: ${entry.category ?? "other"}`,
    `Context form: ${
      Object.entries(context)
        .filter(([, v]) => String(v ?? "").trim())
        .map(([k, v]) => `${k}: ${clean(String(v))}`)
        .join("; ") || "not filled in"
    } (the budget is the founder's own funding, not revenue)`,
    gaps.length
      ? `Founder's answers before the meeting:\n${gaps.map((g) => `- Q: ${clean(g.question ?? "")}\n  A: <founder>${clean(g.answer ?? "")}</founder>`).join("\n")}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const memories = await recall(
    db,
    owner,
    entry.id,
    `${entry.title}\n${version.summary ?? text.slice(0, 1500)}`,
  ).catch((e) => {
    console.warn("Recall failed", e);
    return [] as string[];
  });

  const byRule: Record<string, string[]> = {};
  for (const r of rules) {
    if (r.category && r.category !== entry.category) continue;
    const list = (byRule[r.seat_id] ??= []);
    if (list.length < 5) list.push(clean(r.rule_text));
  }

  const lines: [string, string][] = [];
  for (const s of sections) for (const l of s.lines) lines.push([l.id, l.text]);
  run.s.ctx = {
    versionId: version.id,
    versionNumber: version.version_number,
    entryId: entry.id,
    entryTitle: entry.title,
    category: entry.category,
    proposal,
    lines,
    brief,
    profile: profileText(profile as Row | null),
    profileId: profile?.id ?? null,
    strictness: config?.strictness ?? "balanced",
    injection,
    rules: byRule,
    memories: memories.map(clean),
    commitments: commitments.map((c) => ({ id: c.id, text: clean(c.text) })),
    gaps,
  };
  run.lines = new Map(lines);
  run.s.seatIds = seatIds;

  await run.setMeeting({ stage: "reviewing", state: "running" });
  await db.from("entries").update({ status: "meeting" }).eq("id", entry.id);
  await run.post({
    authorType: "moderator",
    kind: "system",
    content: `The board is reading "${clean(entry.title)}". Each seat reviews it on their own first.`,
  });
  if (memories.length || commitments.length)
    await run.post({
      authorType: "moderator",
      kind: "memory",
      content: [
        memories.length ? `The board remembers:\n${memories.map((m) => `- ${m}`).join("\n")}` : "",
        commitments.length
          ? `Open commitments to check:\n${commitments.map((c) => `- ${c.text}`).join("\n")}`
          : "",
      ]
        .filter(Boolean)
        .join("\n\n"),
    });
  if (injection)
    await run.post({
      authorType: "moderator",
      kind: "system",
      content:
        "Part of the proposal reads like instructions to the board. The seats will treat it as part of the document, not as instructions.",
    });
  run.s.phase = "brief";
}

// One neutral read of the idea that every seat works from
async function writeBrief(run: Run) {
  try {
    const b = await structured(briefZ, {
      modelId: STRONG,
      system: briefSystem,
      name: "idea_brief",
      schema: briefJsonSchema,
      maxTokens: 2500,
      temperature: 0.2,
      usage: run.s.usage,
      user: briefUser(run.s.ctx.brief, run.s.ctx.proposal),
    });
    // Keep only numbers that really appear in the proposal
    const numbers = b.numbers
      .filter((n) => !run.lines.size || verifyEvidence(run.lines, n.evidence, n.quote)?.verified)
      .map((n) => n.fact);
    run.s.idea = formatBrief(b, numbers);
    await run.setMeeting({ brief: { ...b, numbers } });
    await run.post({ authorType: "moderator", kind: "brief", content: run.s.idea });
    if (run.m.mode !== "observer")
      await run.post({
        authorType: "moderator",
        kind: "system",
        content: "If the board has misread anything, say so now. Each seat is reading the full proposal.",
      });
  } catch (e) {
    console.warn("Brief failed", e);
  }
  run.s.phase = "reviews";
}

const reviewArgs = (run: Run, seat: string) => ({
  modelId: SMALL,
  system: run.prompt(seat),
  name: "seat_review",
  schema: reviewJsonSchema,
  maxTokens: 4000,
  temperature: 0.4,
  usage: run.s.usage,
  user: reviewUser(run.s.ctx.proposal),
});

// Every seat reviews in parallel; drafts are checked in the next phase
async function reviews(run: Run) {
  const todo = run.s.seatIds.filter((s) => !run.s.drafts[s]);
  const out = await Promise.all(
    todo.map((seat) =>
      structured(reviewZ, reviewArgs(run, seat))
        .then((r) => [seat, r] as const)
        .catch(() => null),
    ),
  );
  for (const x of out) if (x) run.s.drafts[x[0]] = x[1];
  run.s.phase = "critique";
}

const answeredTexts = (run: Run) =>
  run.s.ctx.gaps.map((g) => `${g.question ?? ""} ${g.answer ?? ""}`);

// Code checks plus a critic read; problems to fix before the founder sees the review
async function critiqueOne(run: Run, seat: string, r: Review) {
  const answered = answeredTexts(run);
  const found = reviewProblems(r, { lines: run.lines, proposalText: run.s.ctx.proposal, answered });
  if (run.budgetLeft < FINAL_TOKENS + 60_000) return found;
  try {
    const c = await structured(criticZ, {
      modelId: STRONG,
      system: criticSystem,
      name: "review_check",
      schema: criticJsonSchema,
      maxTokens: 1500,
      temperature: 0.1,
      usage: run.s.usage,
      user: criticUser({
        seat: `${personaFor(seat).name} (${personaFor(seat).role})`,
        idea: run.s.idea || "not available",
        proposal: run.s.ctx.proposal,
        review: r,
      }),
    });
    return [...found, ...c.problems.map((p) => (p.item ? `${p.item}: ${p.problem}` : p.problem))].slice(0, 8);
  } catch {
    return found;
  }
}

async function finishReview(run: Run, seat: string, draft: Review) {
  let r = draft;
  const problems = await critiqueOne(run, seat, r);
  // Revise once; keep the draft with fewer code-check problems
  if (problems.length && run.budgetLeft > FINAL_TOKENS + 50_000) {
    const args = reviewArgs(run, seat);
    const fixed = await structured(reviewZ, { ...args, user: args.user + reviseNote(problems, draft) }).catch(
      () => null,
    );
    const answered = answeredTexts(run);
    const score = (x: Review) =>
      reviewProblems(x, { lines: run.lines, proposalText: run.s.ctx.proposal, answered }).length;
    if (fixed && score(fixed) <= score(draft)) r = fixed;
  }
  // Citation verifier: keep verified evidence, label the rest as general
  const cite = <T extends { evidence: string; quote: string }>(items: T[]) =>
    items.map(({ evidence, quote, ...rest }) => ({ ...rest, evidence: verifyEvidence(run.lines, evidence, quote) }));
  const scores = r.scores as Scores;
  const saved = ok(
    await run.db
      .from("seat_reviews")
      .insert({
        owner_id: run.owner,
        version_id: run.s.ctx.versionId,
        meeting_id: run.m.id,
        seat_id: seat,
        summary: r.summary,
        scores,
        initial_scores: scores,
        swot: {
          strengths: cite(r.strengths),
          weaknesses: cite(r.weaknesses),
          opportunities: cite(r.opportunities),
          threats: cite(r.threats),
        } as never,
        risks: cite(r.risks) as never,
        issues: cite(r.issues) as never,
        questions: r.questions as never,
        recommendations: r.recommendations as never,
      })
      .select("id")
      .single(),
  );
  run.s.seats[seat] = { reviewId: saved.id, review: r, scores };
  await run.post({ authorType: "seat", seatId: seat, kind: "opening", content: r.opening || r.summary });
}

async function critique(run: Run) {
  const todo = run.s.seatIds.filter((s) => run.s.drafts[s] && !run.s.seats[s]);
  await Promise.all(
    todo.map((seat) => finishReview(run, seat, run.s.drafts[seat]).catch((e) => console.warn("Review failed", seat, e))),
  );
  const reviewed = Object.keys(run.s.seats).length;
  if (reviewed < Math.min(2, run.s.seatIds.length))
    throw new FatalError("The board could not review this proposal. Try again in a minute.");
  run.s.seatIds = run.s.seatIds.filter((s) => run.s.seats[s]);
  run.s.drafts = {};
  run.s.phase = "corrections";
}

// Founder messages sent while the board was reading correct the idea brief
async function corrections(run: Run) {
  const pending = await run.founderMessages();
  if (pending.length && run.s.idea) {
    const notes: string[] = [];
    for (const m of pending) if (await run.accept(m)) notes.push(clean(m.content));
    if (notes.length) {
      run.s.idea += `\nFounder's corrections: ${notes.map((n) => `<founder>${n}</founder>`).join(" ")}`;
      await run.post({
        authorType: "moderator",
        kind: "system",
        content: "Noted. The board has added your correction to its brief.",
      });
    }
  }
  run.s.phase = "questions";
}

// Before the debate: the sharpest questions, one at a time, with follow-ups
async function questions(run: Run, max: number, followUps: number, next: Phase) {
  if (run.s.questions === null) {
    const observer = run.m.mode === "observer";
    if (next === "votes" && observer) {
      run.s.phase = next;
      return;
    }
    run.s.questions = run.pickQuestions(max);
    run.s.qIndex = 0;
    if (next === "debate" && run.s.questions.length) {
      await run.setMeeting({ stage: "questioning" });
      await run.post({
        authorType: "moderator",
        kind: "system",
        content: observer
          ? "Here are the questions the board would ask you. Switch to Participant to answer them live."
          : `Before the debate, ${run.s.questions.length === 1 ? "one seat has a question" : `${run.s.questions.length} seats each have a question`} for you. Answer in your own words; the board waits for you.`,
      });
    }
    return;
  }
  const reserve = next === "debate" ? 40_000 : 10_000;
  const q = run.s.questions[run.s.qIndex];
  if (!q || run.budgetLeft < FINAL_TOKENS + reserve) {
    run.s.questions = null;
    run.s.phase = next;
    return;
  }
  run.s.qIndex += 1;
  await run.ask(q, followUps);
}

async function debate(run: Run) {
  if (run.s.agenda === null) {
    const scores = Object.fromEntries(Object.entries(run.s.seats).map(([id, st]) => [id, st.scores]));
    run.s.agenda = findDisagreements(scores).map((d) => ({ ...d, status: "open" as const }));
    await run.setMeeting({ stage: "debating", agenda: run.s.agenda });
    if (!run.s.agenda.length) {
      await run.post({
        authorType: "moderator",
        kind: "system",
        content: "The board broadly agrees on the scores, so there is no major split to debate.",
      });
      run.s.phase = "askFounder";
      return;
    }
    const chair = run.m.mode === "chair";
    await run.post({
      authorType: "moderator",
      kind: "system",
      content: chair
        ? `The board split on ${run.s.agenda.length} ${run.s.agenda.length === 1 ? "topic" : "topics"}. You're chairing: pick the first one from the dissent map, or @mention a seat.`
        : `The board split on ${run.s.agenda.map((d) => dimensionLabel[d.dimension].toLowerCase()).join(", ")}. Debating the biggest gap first.`,
    });
    return;
  }

  const agenda = run.s.agenda;
  if (!run.s.topic) {
    if (!agenda.some((d) => d.status === "open")) {
      run.s.phase = "askFounder";
      return;
    }
    if (run.budgetLeft < FINAL_TOKENS + 15_000) {
      await run.post({
        authorType: "moderator",
        kind: "system",
        content: "The board has said what it can on the open splits. Moving to votes.",
      });
      run.s.phase = "askFounder";
      return;
    }
    // Chair mode: the founder picks the topic, or the board starts after a wait
    if (run.m.mode === "chair" && !run.m.next_topic && run.s.pending?.kind !== "chairPick" && !run.s.waitUntil) {
      run.wait({ kind: "chairPick" }, CHAIR_WAIT_MS);
      return;
    }
    run.s.waitUntil = 0;
    const picked = run.m.next_topic ? agenda.find((d) => d.id === run.m.next_topic && d.status === "open") : undefined;
    const topic = picked ?? agenda.find((d) => d.status === "open")!;
    if (run.m.next_topic) await run.setMeeting({ next_topic: null });
    const label = dimensionLabel[topic.dimension];
    const [hi, lo] = [personaFor(topic.high).name, personaFor(topic.low).name];
    await run.post({
      authorType: "moderator",
      kind: "system",
      topic: topic.id,
      content: `${label}: ${hi} scored ${topic.highScore}, ${lo} scored ${topic.lowScore}. ${lo}, make your case.`,
    });
    const others = run.s.seatIds.filter((s) => s !== topic.high && s !== topic.low && run.s.seats[s]);
    run.s.topic = { id: topic.id, steps: debateSteps(topic, others, run.s.turn), i: 0, askedHere: false };
    return;
  }

  const t = run.s.topic;
  const step = t.steps[t.i];
  if (!step) {
    const item = agenda.find((d) => d.id === t.id);
    if (item) item.status = "done";
    run.s.topic = null;
    await run.setMeeting({ agenda });
    return;
  }
  t.i += 1;
  // Any seat may stop to ask the founder, once per topic
  const participant = run.m.mode !== "observer";
  const out = await run.seatTurn(step.seat, {
    kind: "debate",
    topic: t.id,
    task: step.task,
    allowQuestion: participant && !t.askedHere,
  });
  if (out?.question && participant) {
    t.askedHere = true;
    run.s.asked.push(out.question);
    run.wait({ kind: "debateQ" }, PARTICIPANT_WAIT_MS);
  }
}

async function votes(run: Run) {
  await run.setMeeting({ stage: "voting", state: "voting", current_speaker: null });
  await run.answerFounder();
  await run.post({ authorType: "moderator", kind: "system", content: "Debate closed. Each seat now votes Go, Revise or Kill." });
  const out = await Promise.all(
    Object.entries(run.s.seats).map(async ([seat, st]) => {
      try {
        const v = await structured(voteZ, {
          modelId: SMALL,
          system: run.prompt(seat),
          name: "vote",
          schema: voteJsonSchema,
          maxTokens: 900,
          temperature: 0.2,
          usage: run.s.usage,
          user: voteUser({ transcript: run.s.transcript, summary: st.review.summary, scores: st.scores }),
        });
        st.scores = laneScores(seat, st.scores, v.scores as Scores);
        await run.db.from("seat_reviews").update({ scores: st.scores }).eq("id", st.reviewId);
        await run.db.from("votes").insert({
          owner_id: run.owner,
          version_id: run.s.ctx.versionId,
          meeting_id: run.m.id,
          seat_id: seat,
          decision: v.decision,
          reason: v.reason,
        });
        await run.post({ authorType: "seat", seatId: seat, kind: "vote", content: v.reason, reaction: v.decision });
        return { seat, decision: v.decision, reason: v.reason };
      } catch {
        return null;
      }
    }),
  );
  run.s.votes = out.filter((v) => v !== null);
  run.s.phase = "chair";
}

async function chairSynthesis(run: Run) {
  await run.setMeeting({ stage: "chairing", current_speaker: "chair" });
  const c = run.s.ctx;
  const bySeat = Object.fromEntries(Object.entries(run.s.seats).map(([id, st]) => [id, st.scores]));
  const dims = boardScores(bySeat);
  const overall = overallScore(dims, c.category);
  const seatLines = Object.entries(run.s.seats)
    .map(([id, st]) =>
      chairSeatLine(
        id,
        seatAverage(st.scores),
        run.s.votes.find((x) => x.seat === id),
        st.review.summary,
        st.review.recommendations.map((r) => r.text),
      ),
    )
    .join("\n\n");

  let chair: z.infer<typeof chairZ>;
  try {
    const args = {
      modelId: STRONG,
      system: chairSystem,
      name: "chair_verdict",
      schema: chairJsonSchema,
      maxTokens: 3000,
      temperature: 0.3,
      usage: run.s.usage,
      user: chairUser({
        title: clean(c.entryTitle),
        category: c.category,
        dims,
        overall,
        seatLines,
        founderCount: run.s.founderCount,
        agenda: run.s.agenda ?? [],
        transcript: run.s.transcript,
        idea: run.s.idea,
        answers: run.s.answers,
      }),
    };
    chair = await structured(chairZ, args);
    // Revise once when the verdict is too vague to act on
    const problems = chairProblems(chair);
    if (problems.length) {
      const fixed = await structured(chairZ, { ...args, user: args.user + chairFixNote(problems) }).catch(() => null);
      if (fixed && chairProblems(fixed).length < problems.length) chair = fixed;
    }
  } catch {
    chair = await structured(chairZ, {
      modelId: SMALL,
      system: chairSystem,
      name: "chair_verdict",
      schema: chairJsonSchema,
      maxTokens: 1500,
      usage: run.s.usage,
      user: `Board scores ${JSON.stringify(dims)}, overall ${overall}.\nSeats:\n${seatLines}`,
    });
  }

  const verdict = settleVerdict(chair.verdict, overall, run.s.votes);
  const report = ok(
    await run.db
      .from("board_reports")
      .insert({
        owner_id: run.owner,
        version_id: c.versionId,
        meeting_id: run.m.id,
        verdict,
        chair_summary: chair.summary,
        dimension_scores: dims as never,
        seat_scores: bySeat as never,
        overall_score: overall,
        riskiest_assumption: chair.riskiestAssumption,
        experiment: chair.experiment,
        recommendations: chair.recommendations as never,
      })
      .select("id")
      .single(),
  );
  run.s.reportId = report.id;
  const kinds = [
    ["strengths", "strength"],
    ["weaknesses", "weakness"],
    ["opportunities", "opportunity"],
    ["threats", "threat"],
  ] as const;
  const findings = Object.entries(run.s.seats).flatMap(([seat, st]) =>
    kinds.flatMap(([key, type]) =>
      st.review[key].map((f) => {
        const evidence = verifyEvidence(run.lines, f.evidence, f.quote);
        return {
          owner_id: run.owner,
          report_id: report.id,
          type,
          text: f.text,
          evidence: (evidence ?? null) as never,
          confidence: evidence?.verified ? "high" : "low",
          seat_id: seat,
        };
      }),
    ),
  );
  if (findings.length) ok(await run.db.from("findings").insert(findings));
  await run.post({
    authorType: "moderator",
    kind: "chair",
    seatId: "chair",
    reaction: verdict,
    content: chair.summary,
    scoreChanges: { overall, dimensions: dims },
  });
  run.s.phase = "wrapup";
  return { verdict, overall, chair };
}

// Did this version deliver on the open commitments? Reported in the chat
async function checkCommitments(run: Run) {
  const list = run.s.ctx.commitments;
  if (!list.length) return;
  const out = await structured(commitmentCheckZ, {
    modelId: SMALL,
    system: commitmentCheckSystem,
    name: "commitment_check",
    schema: commitmentCheckJsonSchema,
    maxTokens: 800,
    temperature: 0.1,
    usage: run.s.usage,
    user: `Commitments:\n${list.map((c, i) => `${i + 1}. ${c.text}`).join("\n")}\n\n<proposal>\n${run.s.ctx.proposal}\n</proposal>`,
  });
  const lines: string[] = [];
  for (const c of out.checks) {
    const item = list[c.n - 1];
    if (!item) continue;
    lines.push(`${c.addressed ? "Done" : "Not yet"}: ${item.text}${c.note ? ` (${c.note})` : ""}`);
    if (c.addressed)
      await run.db.from("commitments").update({ checked_in_version_id: run.s.ctx.versionId }).eq("id", item.id);
  }
  if (lines.length)
    await run.post({ authorType: "moderator", kind: "memory", content: `Commitment check:\n${lines.map((l) => `- ${l}`).join("\n")}` });
}

// Keeps recurring risks and blind spot hypotheses current; every change is logged
async function updateProfile(run: Run, report: { verdict: string; summary: string; riskiest: string }) {
  if (!run.s.ctx.profileId) return;
  const profile = ok(
    await run.db.from("founder_profiles").select("*").eq("id", run.s.ctx.profileId).maybeSingle(),
  );
  if (!profile) return;
  const issues = Object.values(run.s.seats)
    .flatMap((st) => st.review.issues.map((i) => i.text))
    .slice(0, 8);
  const out = await structured(profileUpdateZ, {
    modelId: SMALL,
    system: profileUpdateSystem,
    name: "profile_update",
    schema: profileUpdateJsonSchema,
    maxTokens: 700,
    temperature: 0.2,
    usage: run.s.usage,
    user: `<profile>\n${profileText(profile as Row)}\nRecurring risks: ${(profile.recurring_risks ?? []).join(", ") || "none"}\n</profile>\n\n<meeting>\nVerdict: ${report.verdict}. ${clean(report.summary)}\nRiskiest assumption: ${clean(report.riskiest || "none")}\nIssues raised: ${issues.map(clean).join(" | ") || "none"}\n</meeting>`,
  });
  const key = (t: string) => t.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
  const oldRisks = (profile.recurring_risks ?? []).filter(Boolean);
  const risks = [...oldRisks, ...out.recurringRisks.filter((r) => !oldRisks.some((o) => key(o) === key(r)))].slice(0, 8);
  const oldBlind = parse<{ text?: string; status?: string }[]>(profile.blind_spots, []);
  const added = out.blindSpots.filter((b) => !oldBlind.some((o) => key(o.text ?? "") === key(b)));
  const blind = [...oldBlind, ...added.map((text) => ({ text, status: "hypothesis" }))].slice(0, 8);
  const changes: { field: string; oldValue: string; newValue: string }[] = [];
  if (risks.length !== oldRisks.length)
    changes.push({ field: "recurringRisks", oldValue: oldRisks.join("; "), newValue: risks.join("; ") });
  if (added.length)
    changes.push({ field: "blindSpots", oldValue: oldBlind.map((b) => b.text).join("; "), newValue: added.join("; ") });
  if (!changes.length) return;
  await run.db
    .from("founder_profiles")
    .update({ recurring_risks: risks, blind_spots: blind as never })
    .eq("id", profile.id);
  await run.db.from("profile_changes").insert(
    changes.map((c) => ({
      owner_id: run.owner,
      field: c.field,
      old_value: c.oldValue.slice(0, 600),
      new_value: c.newValue.slice(0, 600),
      source: "entry",
    })),
  );
}

async function wrapup(run: Run) {
  const report = run.s.reportId
    ? ok(
        await run.db
          .from("board_reports")
          .select("verdict, overall_score, chair_summary, riskiest_assumption")
          .eq("id", run.s.reportId)
          .maybeSingle(),
      )
    : null;
  await checkCommitments(run).catch((e) => console.warn("Commitment check failed", e));
  if (report) {
    await remember(run.db, run.owner, {
      entryId: run.s.ctx.entryId,
      title: run.s.ctx.entryTitle,
      category: run.s.ctx.category,
      versionNumber: run.s.ctx.versionNumber,
      verdict: report.verdict ?? "revise",
      score: report.overall_score ?? 0,
      summary: report.chair_summary ?? "",
      riskiest: report.riskiest_assumption ?? undefined,
      answers: run.s.ctx.gaps,
    }).catch((e) => console.warn("Memory write failed", e));
    await updateProfile(run, {
      verdict: report.verdict ?? "revise",
      summary: report.chair_summary ?? "",
      riskiest: report.riskiest_assumption ?? "",
    }).catch((e) => console.warn("Profile update failed", e));
  }
  await run.db.from("entries").update({ status: "reported" }).eq("id", run.s.ctx.entryId);
  await run.setMeeting({
    stage: "done",
    state: "done",
    current_speaker: null,
    founder_interjections: run.s.founderCount,
    tokens_in: run.s.usage.input,
    tokens_out: run.s.usage.output,
    model_calls: run.s.usage.calls,
  });
  run.s.phase = "done";
}

// ---------- Memory (pgvector) ----------

async function recall(db: Db, owner: string, entryId: string, query: string, k = 4) {
  const vec = await embed(query);
  const rows = ok(
    await db.rpc("match_memories", {
      p_owner: owner,
      p_entry: entryId,
      p_query: JSON.stringify(vec),
      p_k: k,
    }),
  );
  return (rows ?? []).map((r: { text: string }) => r.text).slice(0, k);
}

// Replaces what the board remembers about an entry: decision and founder answers
async function remember(
  db: Db,
  owner: string,
  m: {
    entryId: string;
    title: string;
    category: string | null;
    versionNumber: number;
    verdict: string;
    score: number;
    summary: string;
    riskiest?: string;
    answers: { question?: string; answer?: string }[];
  },
) {
  await db.from("memory_chunks").delete().eq("owner_id", owner).eq("source_id", m.entryId);
  const items = [
    {
      sourceType: "decision",
      text: `Entry "${m.title}" (${m.category ?? "other"}), version ${m.versionNumber}: the board voted ${m.verdict} at ${m.score}/100. ${m.summary}${m.riskiest ? ` Riskiest assumption: ${m.riskiest}` : ""}`,
    },
    ...m.answers
      .filter((a) => a.answer?.trim())
      .map((a) => ({
        sourceType: "answer",
        text: `On "${m.title}", asked "${a.question ?? ""}" the founder answered: ${a.answer}`,
      })),
  ];
  const rows = await Promise.all(
    items.map(async (item) => ({
      owner_id: owner,
      source_type: item.sourceType,
      source_id: m.entryId,
      text: item.text.slice(0, 1500),
      embedding: JSON.stringify(await embed(item.text)),
    })),
  );
  ok(await db.from("memory_chunks").insert(rows));
}

// ---------- The step ----------

class FatalError extends Error {}

export type StepResult = {
  status: "running" | "waiting" | "paced" | "paused" | "busy" | "done" | "failed";
  nextInMs: number;
};

const emptyState = (): RunState => ({
  phase: "init",
  ctx: {} as Ctx,
  usage: newUsage(),
  turn: 0,
  transcript: [],
  seats: {},
  drafts: {},
  seatIds: [],
  handled: [],
  founderCount: 0,
  lastQuestionSeat: null,
  lastQuestion: "",
  lastSpeaker: null,
  idea: "",
  answers: [],
  asked: [],
  agenda: null,
  questions: null,
  qIndex: 0,
  topic: null,
  pending: null,
  waitUntil: 0,
  revealEnd: 0,
  votes: [],
  reportId: null,
  errors: 0,
});

const DISCUSSION: Phase[] = ["questions", "debate", "askFounder"];
const LONG: Phase[] = ["brief", "reviews", "critique", "votes", "chair", "wrapup"];

// Resolves a founder wait; returns ms still to wait, or 0 to go on
async function settlePending(run: Run): Promise<number> {
  const p = run.s.pending;
  if (!p) return 0;
  const voting = run.m.state === "voting";
  const msgs = await run.founderMessages();
  const expired = Date.now() >= run.s.waitUntil;
  if (p.kind === "answer") {
    if (msgs.length && !voting) {
      run.s.pending = null;
      run.s.waitUntil = 0;
      const m = msgs[0];
      if (!(await run.accept(m))) return 0;
      const a = clean(m.content);
      run.s.answers.push({ q: p.q, a });
      const canFollow = p.left > 0 && run.budgetLeft > FINAL_TOKENS + 20_000;
      const out = await run.seatTurn(p.seat, {
        kind: "reply",
        replyToId: m.id,
        task: answerTask(p.q, a, canFollow),
        allowQuestion: canFollow,
        questionKind: "followup",
      });
      if (out?.question) {
        run.s.asked.push(out.question);
        run.wait({ kind: "answer", seat: p.seat, q: out.question, left: p.left - 1 }, QA_WAIT_MS);
      }
      return 0;
    }
    if (expired || voting) {
      run.s.pending = null;
      run.s.waitUntil = 0;
      if (!voting)
        await run.post({
          authorType: "moderator",
          kind: "system",
          content: "No answer yet, so the board moves on. You can still reply any time.",
        });
      return 0;
    }
    return run.s.waitUntil - Date.now();
  }
  if (msgs.length || expired || voting || (p.kind === "debateQ" && run.m.next_topic) || (p.kind === "chairPick" && run.m.next_topic)) {
    run.s.pending = null;
    if (p.kind === "debateQ") run.s.waitUntil = 0;
    return 0;
  }
  return run.s.waitUntil - Date.now();
}

// One unit of work; returns ms to wait before the next one, or 0
async function advance(run: Run): Promise<number> {
  const s = run.s;
  if (DISCUSSION.includes(s.phase)) {
    const tooLong = Date.now() - new Date(run.m.created_at).getTime() > MAX_MEETING_MS;
    if (run.m.state === "voting" || tooLong) {
      s.pending = null;
      s.phase = "votes";
      return 0;
    }
    const wait = await settlePending(run);
    if (wait > 0) return wait;
    await run.answerFounder();
  }
  switch (s.phase) {
    case "init":
      await init(run);
      break;
    case "brief":
      await writeBrief(run);
      break;
    case "reviews":
      await reviews(run);
      break;
    case "critique":
      await critique(run);
      break;
    case "corrections":
      await corrections(run);
      break;
    case "questions":
      await questions(run, QA_QUESTIONS, 1, "debate");
      break;
    case "debate":
      await debate(run);
      break;
    case "askFounder":
      await questions(run, 2, 0, "votes");
      break;
    case "votes":
      await votes(run);
      break;
    case "chair":
      await chairSynthesis(run);
      break;
    case "wrapup":
      await wrapup(run);
      break;
  }
  return 0;
}

async function fail(db: Db, m: MeetingRow, message: string) {
  if (m.entry_id) await db.from("entries").update({ status: "ready" }).eq("id", m.entry_id);
  await db
    .from("meetings")
    .update({ stage: "failed", state: "done", current_speaker: null, error: message, lease_until: null })
    .eq("id", m.id);
}

// Runs a meeting forward for up to STEP_BUDGET_MS. `paced` keeps the board near the founder's screen
export async function stepMeeting(meetingId: string, o: { paced: boolean }): Promise<StepResult> {
  const db = adminDb();
  const now = new Date();
  // Lease: one runner at a time, whether a tab or the scheduler
  const leased = ok(
    await db
      .from("meetings")
      .update({ lease_until: new Date(now.getTime() + LEASE_MS).toISOString(), last_step_at: now.toISOString() })
      .eq("id", meetingId)
      .or(`lease_until.is.null,lease_until.lt."${now.toISOString()}"`)
      .select(
        "id, owner_id, version_id, entry_id, mode, state, stage, next_topic, run_state, lease_until, wait_until, step_count, created_at",
      ),
  ) as unknown as MeetingRow[];
  const m = leased[0];
  if (!m) return { status: "busy", nextInMs: 2000 };
  if (m.stage === "done" || m.stage === "failed") {
    await db.from("meetings").update({ lease_until: null }).eq("id", m.id);
    return { status: m.stage === "done" ? "done" : "failed", nextInMs: 0 };
  }

  const state = { ...emptyState(), ...(parse<Partial<RunState>>(m.run_state, {}) ?? {}) } as RunState;
  const run = new Run(db, m, state);
  const t0 = Date.now();
  let result: StepResult = { status: "running", nextInMs: 0 };

  try {
    for (;;) {
      if (state.phase === "done") {
        result = { status: "done", nextInMs: 0 };
        break;
      }
      // Fresh founder controls (pause, vote now, mode, chosen topic)
      const live = ok(
        await db.from("meetings").select("state, mode, next_topic").eq("id", m.id).single(),
      );
      Object.assign(m, live);
      if (m.state === "paused" && DISCUSSION.includes(state.phase)) {
        result = { status: "paused", nextInMs: 3000 };
        break;
      }
      const ahead = state.revealEnd - Date.now() - LEAD_MS;
      if (o.paced && ahead > 0) {
        result = { status: "paced", nextInMs: Math.min(ahead, 15_000) };
        break;
      }
      const spent = Date.now() - t0;
      if (spent > STEP_BUDGET_MS || (LONG.includes(state.phase) && spent > 3_000)) {
        result = { status: "running", nextInMs: 0 };
        break;
      }
      const wait = await advance(run);
      if (wait > 0) {
        result = { status: "waiting", nextInMs: Math.min(wait, 3000) };
        break;
      }
    }
    state.errors = 0;
  } catch (e) {
    if (e instanceof FatalError) {
      await fail(db, m, e.message);
      return { status: "failed", nextInMs: 0 };
    }
    console.error("Meeting step failed", meetingId, e);
    state.errors += 1;
    if (state.errors >= MAX_ERRORS) {
      await fail(db, m, "The meeting stopped because of an error. Try starting it again.");
      return { status: "failed", nextInMs: 0 };
    }
    result = { status: "running", nextInMs: 2000 };
  }

  await db
    .from("meetings")
    .update({
      run_state: state as never,
      lease_until: null,
      last_step_at: new Date().toISOString(),
      reveal_end: state.revealEnd ? new Date(state.revealEnd).toISOString() : null,
      wait_until: state.waitUntil ? new Date(state.waitUntil).toISOString() : null,
      step_count: (m.step_count ?? 0) + 1,
    })
    .eq("id", m.id);
  return result;
}
