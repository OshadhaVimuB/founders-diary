import type { Context } from "aws-lambda";
import { Amplify } from "aws-amplify";
import { generateClient } from "aws-amplify/data";
import { getAmplifyDataClientConfig } from "@aws-amplify/backend/function/runtime";
import type { z } from "zod";
import { env } from "$amplify/env/orchestrator";
import type { Schema } from "../../data/resource";
import { callTool, newUsage } from "../../shared/converse";
import { inLane, laneScores, personaFor } from "../../shared/seats";
import { recall, remember } from "./memory";
import {
  boardScores,
  clampScore,
  dimensionLabel,
  findDisagreements,
  overallScore,
  seatAverage,
  type Disagreement,
  type Scores,
  settleVerdict,
} from "../../../lib/scoring";
import {
  linedProposal,
  looksLikeInjection,
  verifyEvidence,
  type Section,
} from "./evidence";
import { revealMs } from "../../../lib/meetings/pace";
import {
  chairProblems,
  repeatedLine,
  reviewProblems,
  similarity,
} from "./quality";
import {
  answerTask,
  briefJsonSchema,
  briefSystem,
  briefUser,
  briefZ,
  chairFixNote,
  criticJsonSchema,
  criticSystem,
  criticUser,
  criticZ,
  formatBrief,
  reviewNotes,
  reviseNote,
  chairJsonSchema,
  chairSeatLine,
  chairSystem,
  chairUser,
  chairZ,
  commitmentCheckJsonSchema,
  commitmentCheckSystem,
  profileUpdateJsonSchema,
  profileUpdateSystem,
  profileUpdateZ,
  commitmentCheckZ,
  debateSteps,
  founderReplyTask,
  reviewJsonSchema,
  reviewUser,
  reviewZ,
  seatSystem,
  turnJsonSchema,
  turnUser,
  turnZ,
  voteJsonSchema,
  voteUser,
  voteZ,
  type Review,
  type Turn,
} from "./prompts";

const { resourceConfig, libraryOptions } =
  await getAmplifyDataClientConfig(env);
Amplify.configure(resourceConfig, libraryOptions);
const client = generateClient<Schema>();

const MAX_FOUNDER_MESSAGES = 20;
const PROPOSAL_CHARS = 22_000;
// Token budget for one whole meeting
const TOKEN_BUDGET = 200_000;
// Tokens kept back for votes and the chair
const FINAL_TOKENS = 45_000;
// Time kept back for votes and the chair
const RESERVE_MS = 150_000;
const PARTICIPANT_WAIT_MS = 75_000;
const QA_WAIT_MS = 90_000;
const QA_QUESTIONS = 4;
const CHAIR_WAIT_MS = 60_000;
// How far the board may run ahead of what the founder has seen typed
const LEAD_MS = 25_000;

type Msg = Schema["DebateMessage"]["type"];
type Meeting = Schema["Meeting"]["type"];
type Event = Parameters<Schema["runBoardMeeting"]["functionHandler"]>[0];
type SeatState = {
  reviewId: string;
  review: Review;
  scores: Scores;
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function check<T>(res: { data: T; errors?: readonly { message: string }[] }) {
  if (res.errors?.length) throw new Error(res.errors[0].message);
  return res.data;
}

const parse = <T>(v: unknown, fallback: T): T => {
  let out: unknown = v ?? fallback;
  try {
    for (let i = 0; i < 2 && typeof out === "string"; i++)
      out = JSON.parse(out);
  } catch {
    return fallback;
  }
  return (out ?? fallback) as T;
};

const clean = (s: string) => s.replace(/[<>]/g, "");

async function listAll<T>(
  fetch: (nextToken?: string | null) => Promise<{
    data: T[];
    nextToken?: string | null;
    errors?: readonly { message: string }[];
  }>,
) {
  const out: T[] = [];
  let token: string | null | undefined;
  do {
    const res = await fetch(token);
    out.push(...check(res));
    token = res.nextToken;
  } while (token);
  return out;
}

// Calls a model, validates with zod, retries once with the error
async function structured<T extends z.ZodType>(
  zod: T,
  args: Parameters<typeof callTool>[0],
): Promise<z.infer<T>> {
  const first = await callTool(args);
  const ok = zod.safeParse(first);
  if (ok.success) return ok.data;
  const retry = await callTool({
    ...args,
    user: `${args.user}\n\nYour last reply failed validation: ${ok.error.issues
      .slice(0, 3)
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ")}. Reply again with every required field.`,
  });
  return zod.parse(retry);
}

function profileText(p: Schema["FounderProfile"]["type"] | undefined) {
  if (!p) return "No profile yet.";
  const list = (v?: (string | null)[] | null) =>
    (v ?? []).filter(Boolean).join(", ") || "not given";
  const blind = parse<{ text?: string }[]>(p.blindSpots, [])
    .map((b) => b.text)
    .filter(Boolean);
  return clean(
    [
      `Name: ${p.name ?? "not given"}`,
      `Role: ${p.role ?? "not given"}; stage: ${p.companyStage ?? "not given"}; sector: ${p.sector ?? "not given"}`,
      `Team size: ${p.teamSize ?? "not given"}; roles covered: ${list(p.teamRolesCovered)}`,
      `Experience: ${p.experienceYears ?? "?"} years${p.isRepeatFounder ? ", repeat founder" : ""}`,
      `Goals: ${list(p.goals)}; main challenge: ${p.mainChallenge ?? "not given"}`,
      `Strengths: ${list(p.strengths)}`,
      `Blind spots (hypotheses): ${blind.join(", ") || "none yet"}`,
      p.summary ? `Summary: ${p.summary}` : "",
    ]
      .filter(Boolean)
      .join("\n"),
  );
}

class MeetingRun {
  usage = newUsage();
  turn = 0;
  transcript: string[] = [];
  seats: Record<string, SeatState> = {};
  handled = new Set<string>();
  founderCount = 0;
  lastQuestionSeat: string | null = null;
  lastQuestion = "";
  lastSpeaker: string | null = null;
  // Shared idea brief and the founder's answers to board questions
  idea = "";
  answers: { q: string; a: string }[] = [];
  asked: string[] = [];
  // When the founder's screen will have finished typing the last message
  revealEnd = 0;
  lines = new Map<string, string>();
  agenda: (Disagreement & { status: "open" | "done" })[] = [];

  constructor(
    public meeting: Meeting,
    public owner: string,
    public ctx: Context,
    public seatIds: string[],
    public system: (seatId: string, idea: string) => string,
    public proposal: string,
  ) {}

  prompt(seat: string) {
    return this.system(seat, this.idea);
  }

  get timeLeft() {
    return this.ctx.getRemainingTimeInMillis() - RESERVE_MS;
  }

  get budgetLeft() {
    return TOKEN_BUDGET - this.usage.input - this.usage.output;
  }

  // Waits so the board stays at most LEAD_MS ahead of the founder's screen
  async keepPace() {
    const ahead = this.revealEnd - Date.now() - LEAD_MS;
    const room = this.ctx.getRemainingTimeInMillis() - RESERVE_MS - 20_000;
    if (ahead > 0 && room > 0) await sleep(Math.min(ahead, room));
  }

  async setMeeting(patch: Partial<Meeting>) {
    const res = await client.models.Meeting.update({
      id: this.meeting.id,
      ...patch,
    } as never);
    const data = check(res);
    if (data) this.meeting = data as Meeting;
  }

  async post(
    m: Pick<Msg, "authorType" | "content"> & Partial<Msg>,
  ): Promise<Msg | null> {
    this.turn += 1;
    const who =
      m.authorType === "seat" ? personaFor(m.seatId ?? "").name : "Moderator";
    // The brief already sits in every seat's system prompt
    if (m.kind !== "brief") this.transcript.push(`${who}: ${m.content}`);
    const typed = m.authorType === "seat" && m.kind !== "chair";
    this.revealEnd =
      Math.max(Date.now(), this.revealEnd) +
      (typed ? revealMs(m.content) : 600);
    const res = await client.models.DebateMessage.create({
      meetingId: this.meeting.id,
      versionId: this.meeting.versionId,
      turn: this.turn,
      owner: this.owner,
      ...m,
    } as never);
    return check(res) as Msg | null;
  }

  // Reloads meeting state and waits while paused
  async checkpoint(): Promise<"run" | "vote"> {
    for (;;) {
      const m = check(await client.models.Meeting.get({ id: this.meeting.id }));
      if (m) this.meeting = m as Meeting;
      if (this.meeting.state === "voting" || this.meeting.state === "done")
        return "vote";
      if (this.meeting.state !== "paused") break;
      if (this.timeLeft < 5_000) {
        await this.setMeeting({ state: "running" });
        await this.post({
          authorType: "moderator",
          kind: "system",
          content:
            "The pause ran out of time, so the board is moving to votes.",
        });
        return "vote";
      }
      await sleep(2500);
    }
    await this.answerFounder();
    return "run";
  }

  async founderMessages() {
    const all = await listAll((nextToken) =>
      client.models.DebateMessage.list({
        filter: {
          meetingId: { eq: this.meeting.id },
          authorType: { eq: "founder" },
        },
        nextToken,
      }),
    );
    return all
      .filter((m) => !this.handled.has(m.id))
      .sort((a, b) => (a.createdAt ?? "").localeCompare(b.createdAt ?? ""));
  }

  // Waits for the founder to say something, counted from when they can read the question
  async waitForFounder(ms: number) {
    const start = Math.max(Date.now(), this.revealEnd);
    const until = Math.min(start + ms, Date.now() + Math.max(0, this.timeLeft));
    while (Date.now() < until) {
      if ((await this.founderMessages()).length) return true;
      const m = check(await client.models.Meeting.get({ id: this.meeting.id }));
      if (m) this.meeting = m as Meeting;
      if (this.meeting.state === "voting" || this.meeting.nextTopic)
        return false;
      await sleep(2500);
    }
    return false;
  }

  pickResponders(m: Msg): string[] {
    const mentioned = (m.mentions ?? [])
      .filter((s): s is string => !!s && this.seatIds.includes(s))
      .slice(0, 2);
    if (mentioned.length) return mentioned;
    if (this.lastQuestionSeat) return [this.lastQuestionSeat];
    const t = m.content.toLowerCase();
    const topics: [RegExp, string][] = [
      [/pric|cost|margin|revenue|budget|runway|cash|£|\$|€|profit/, "cfo"],
      [/build|tech|stack|ai\b|model|api|engineer|integrat|security/, "cto"],
      [/gdpr|legal|privacy|consent|contract|licen|regulat|compliance/, "legal"],
      [/market|competit|position|channel|brand|acquisition|marketing/, "cmo"],
      [/customer|user|pain|would pay|onboard/, "customer"],
      [/raise|investor|valuation|moat|scale|exit/, "investor"],
    ];
    const hit = topics.find(([r, s]) => r.test(t) && this.seatIds.includes(s));
    if (hit) return [hit[1]];
    return [this.lastSpeaker ?? this.seatIds[0]];
  }

  // Counts a founder message; false once the meeting has taken all it can
  async accept(m: Msg) {
    this.handled.add(m.id);
    this.founderCount += 1;
    this.transcript.push(`Founder: <founder>${clean(m.content)}</founder>`);
    if (this.founderCount <= MAX_FOUNDER_MESSAGES) return true;
    if (this.founderCount === MAX_FOUNDER_MESSAGES + 1)
      await this.post({
        authorType: "moderator",
        kind: "system",
        content:
          "The board has taken all the questions it can in this meeting. Bring the rest to the next version.",
      });
    return false;
  }

  async answerFounder() {
    const pending = await this.founderMessages();
    for (const m of pending) {
      if (!(await this.accept(m))) continue;
      const text = clean(m.content);
      for (const seat of this.pickResponders(m)) {
        const answering = seat === this.lastQuestionSeat && this.lastQuestion;
        if (answering) this.answers.push({ q: this.lastQuestion, a: text });
        await this.seatTurn(seat, {
          kind: "reply",
          replyToId: m.id,
          task: answering
            ? answerTask(this.lastQuestion, text, false)
            : founderReplyTask(text),
        });
      }
      this.lastQuestionSeat = null;
      this.lastQuestion = "";
    }
  }

  // Waits for the founder's answer to a question and takes the first message
  async takeAnswer(ms: number) {
    if (!(await this.waitForFounder(ms))) return null;
    const [m] = await this.founderMessages();
    if (!m || !(await this.accept(m))) return null;
    return m;
  }

  // Asks one question, hears the answer, and lets the seat follow up once
  async ask(seat: string, question: string, why: string, followUps = 1) {
    this.asked.push(question);
    await this.post({
      authorType: "seat",
      seatId: seat,
      kind: "question",
      content: why ? `${question}\n\n${why}` : question,
    });
    if (this.meeting.mode === "observer") return;
    let q = question;
    for (let left = followUps; ; left--) {
      const m = await this.takeAnswer(QA_WAIT_MS);
      if (!m) {
        if (this.meeting.state !== "voting")
          await this.post({
            authorType: "moderator",
            kind: "system",
            content:
              "No answer yet, so the board moves on. You can still reply any time.",
          });
        return;
      }
      const a = clean(m.content);
      this.answers.push({ q, a });
      const canFollow = left > 0 && this.budgetLeft > FINAL_TOKENS + 20_000;
      const out = await this.seatTurn(seat, {
        kind: "reply",
        replyToId: m.id,
        task: answerTask(q, a, canFollow),
        allowQuestion: canFollow,
        questionKind: "followup",
      });
      if (!out?.question) return;
      this.asked.push(out.question);
      q = out.question;
    }
  }

  applyChanges(seat: string, turn: Turn) {
    const s = this.seats[seat];
    if (!s) return [];
    const changes = [];
    for (const c of turn.scoreChanges) {
      if (!inLane(seat, c.dimension)) continue;
      const from = s.scores[c.dimension];
      const to = clampScore(Math.max(from - 25, Math.min(from + 25, c.to)));
      if (to === from) continue;
      s.scores = { ...s.scores, [c.dimension]: to };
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
    const s = this.seats[seat];
    if (!s) return null;
    await this.keepPace();
    await this.setMeeting({ currentSpeaker: seat });
    const call = (task: string) =>
      structured(turnZ, {
        modelId: env.SMALL_MODEL,
        system: this.prompt(seat),
        name: "chat_turn",
        schema: turnJsonSchema,
        maxTokens: 1200,
        temperature: 0.5,
        usage: this.usage,
        user: turnUser({
          transcript: this.transcript,
          summary: s.review.summary,
          notes: reviewNotes(s.review),
          scores: s.scores,
          task,
          allowQuestion: o.allowQuestion,
        }),
      });
    let turn: Turn;
    try {
      turn = await call(o.task);
      // One retry when the turn only repeats an earlier line
      const repeat = repeatedLine(turn.message, this.transcript);
      if (repeat && this.budgetLeft > FINAL_TOKENS + 10_000)
        turn = await call(
          `${o.task}\nYour draft repeated this earlier line: "${repeat.slice(0, 200)}". Make a different point, bring a new fact, or concede.`,
        ).catch(() => turn);
    } catch {
      await this.setMeeting({ currentSpeaker: null });
      return null;
    }
    const changes = this.applyChanges(seat, turn);
    const question = o.allowQuestion ? turn.questionForFounder : "";
    const content = question ? `${turn.message}\n\n${question}` : turn.message;
    const msg = await this.post({
      authorType: "seat",
      seatId: seat,
      kind: question ? (o.questionKind ?? "question") : o.kind,
      topic: o.topic,
      replyToId: o.replyToId,
      content,
      scoreChanges: changes.length ? JSON.stringify(changes) : undefined,
    });
    this.lastSpeaker = seat;
    if (question) {
      this.lastQuestionSeat = seat;
      this.lastQuestion = question;
    }
    if (changes.length)
      await client.models.SeatReview.update({
        id: s.reviewId,
        scores: JSON.stringify(s.scores),
      });
    await this.setMeeting({ currentSpeaker: null });
    return msg ? { msg, question } : null;
  }
}

// One neutral read of the idea that every seat works from
async function writeBrief(run: MeetingRun, context: string) {
  const b = await structured(briefZ, {
    modelId: env.STRONG_MODEL,
    system: briefSystem,
    name: "idea_brief",
    schema: briefJsonSchema,
    maxTokens: 2500,
    temperature: 0.2,
    usage: run.usage,
    user: briefUser(context, run.proposal),
  });
  // Keep only numbers that really appear in the proposal
  const numbers = b.numbers
    .filter(
      (n) =>
        !run.lines.size ||
        verifyEvidence(run.lines, n.evidence, n.quote)?.verified,
    )
    .map((n) => n.fact);
  run.idea = formatBrief(b, numbers);
  await run.setMeeting({ brief: JSON.stringify({ ...b, numbers }) });
  await run.post({ authorType: "moderator", kind: "brief", content: run.idea });
  if (run.meeting.mode !== "observer")
    await run.post({
      authorType: "moderator",
      kind: "system",
      content:
        "If the board has misread anything, say so now. Each seat is reading the full proposal.",
    });
}

// Code checks plus a critic read; problems to fix before the founder sees the review
async function critique(
  run: MeetingRun,
  seat: string,
  r: Review,
  answered: string[],
) {
  const found = reviewProblems(r, {
    lines: run.lines,
    proposalText: run.proposal,
    answered,
  });
  if (run.budgetLeft < FINAL_TOKENS + 60_000) return found;
  try {
    const c = await structured(criticZ, {
      modelId: env.STRONG_MODEL,
      system: criticSystem,
      name: "review_check",
      schema: criticJsonSchema,
      maxTokens: 1500,
      temperature: 0.1,
      usage: run.usage,
      user: criticUser({
        seat: `${personaFor(seat).name} (${personaFor(seat).role})`,
        idea: run.idea || "not available",
        proposal: run.proposal,
        review: r,
      }),
    });
    return [
      ...found,
      ...c.problems.map((p) =>
        p.item ? `${p.item}: ${p.problem}` : p.problem,
      ),
    ].slice(0, 8);
  } catch {
    return found;
  }
}

async function review(
  run: MeetingRun,
  seat: string,
  versionId: string,
  answered: string[],
): Promise<void> {
  const args = {
    modelId: env.SMALL_MODEL,
    system: run.prompt(seat),
    name: "seat_review",
    schema: reviewJsonSchema,
    maxTokens: 4000,
    temperature: 0.4,
    usage: run.usage,
    user: reviewUser(run.proposal),
  };
  let r = await structured(reviewZ, args);
  const problems = await critique(run, seat, r, answered);
  // Revise once; keep the draft with fewer code-check problems
  if (problems.length && run.budgetLeft > FINAL_TOKENS + 50_000) {
    const draft = r;
    const fixed = await structured(reviewZ, {
      ...args,
      user: args.user + reviseNote(problems, draft),
    }).catch(() => null);
    const score = (x: Review) =>
      reviewProblems(x, {
        lines: run.lines,
        proposalText: run.proposal,
        answered,
      }).length;
    if (fixed && score(fixed) <= score(draft)) r = fixed;
  }
  // Citation verifier: keep verified evidence, label the rest as general
  const cite = <T extends { evidence: string; quote: string }>(items: T[]) =>
    items.map(({ evidence, quote, ...rest }) => ({
      ...rest,
      evidence: verifyEvidence(run.lines, evidence, quote),
    }));
  const swot = {
    strengths: cite(r.strengths),
    weaknesses: cite(r.weaknesses),
    opportunities: cite(r.opportunities),
    threats: cite(r.threats),
  };
  const scores = r.scores as Scores;
  const saved = check(
    await client.models.SeatReview.create({
      versionId,
      meetingId: run.meeting.id,
      seatId: seat,
      summary: r.summary,
      scores: JSON.stringify(scores),
      initialScores: JSON.stringify(scores),
      swot: JSON.stringify(swot),
      risks: JSON.stringify(cite(r.risks)),
      issues: JSON.stringify(cite(r.issues)),
      questions: JSON.stringify(r.questions),
      recommendations: JSON.stringify(r.recommendations),
      owner: run.owner,
    } as never),
  );
  if (!saved) throw new Error("Could not save review");
  run.seats[seat] = { reviewId: saved.id, review: r, scores };
  await run.post({
    authorType: "seat",
    seatId: seat,
    kind: "opening",
    content: r.opening || r.summary,
  });
}

async function debate(run: MeetingRun) {
  const scores = Object.fromEntries(
    Object.entries(run.seats).map(([id, s]) => [id, s.scores]),
  );
  run.agenda = findDisagreements(scores).map((d) => ({ ...d, status: "open" }));
  await run.setMeeting({
    stage: "debating",
    agenda: JSON.stringify(run.agenda),
  });

  if (!run.agenda.length) {
    await run.post({
      authorType: "moderator",
      kind: "system",
      content:
        "The board broadly agrees on the scores, so there is no major split to debate.",
    });
    return;
  }

  const chair = run.meeting.mode === "chair";
  await run.post({
    authorType: "moderator",
    kind: "system",
    content: chair
      ? `The board split on ${run.agenda.length} ${run.agenda.length === 1 ? "topic" : "topics"}. You're chairing: pick the first one from the dissent map, or @mention a seat.`
      : `The board split on ${run.agenda.map((d) => dimensionLabel[d.dimension].toLowerCase()).join(", ")}. Debating the biggest gap first.`,
  });

  while (run.agenda.some((d) => d.status === "open")) {
    if ((await run.checkpoint()) === "vote" || run.timeLeft < 30_000) return;
    if (run.budgetLeft < FINAL_TOKENS + 15_000) {
      await run.post({
        authorType: "moderator",
        kind: "system",
        content:
          "The board has said what it can on the open splits. Moving to votes.",
      });
      return;
    }

    if (chair && !run.meeting.nextTopic) {
      await run.waitForFounder(CHAIR_WAIT_MS);
      if ((await run.checkpoint()) === "vote") return;
    }
    const picked = run.meeting.nextTopic
      ? run.agenda.find(
          (d) => d.id === run.meeting.nextTopic && d.status === "open",
        )
      : undefined;
    const topic = picked ?? run.agenda.find((d) => d.status === "open")!;
    if (run.meeting.nextTopic) await run.setMeeting({ nextTopic: null });

    const label = dimensionLabel[topic.dimension];
    const [hi, lo] = [personaFor(topic.high).name, personaFor(topic.low).name];
    await run.post({
      authorType: "moderator",
      kind: "system",
      topic: topic.id,
      content: `${label}: ${hi} scored ${topic.highScore}, ${lo} scored ${topic.lowScore}. ${lo}, make your case.`,
    });

    const participant = run.meeting.mode !== "observer";
    const others = run.seatIds.filter(
      (s) => s !== topic.high && s !== topic.low && run.seats[s],
    );
    const steps = debateSteps(topic, others, run.turn);

    // Any seat may stop to ask the founder, once per topic
    let askedHere = false;
    for (const step of steps) {
      if ((await run.checkpoint()) === "vote" || run.timeLeft < 20_000) return;
      const out = await run.seatTurn(step.seat, {
        kind: "debate",
        topic: topic.id,
        task: step.task,
        allowQuestion: participant && !askedHere,
      });
      if (out?.question && participant) {
        askedHere = true;
        run.asked.push(out.question);
        await run.waitForFounder(PARTICIPANT_WAIT_MS);
        if ((await run.checkpoint()) === "vote") return;
      }
    }
    topic.status = "done";
    await run.setMeeting({ agenda: JSON.stringify(run.agenda) });
  }
}

// Review questions ranked by stakes, one per seat, skipping ones already asked
function pickQuestions(run: MeetingRun, max: number) {
  const all = Object.entries(run.seats)
    .flatMap(([seat, s]) => s.review.questions.map((q) => ({ seat, ...q })))
    .sort((a, b) => b.stakes - a.stakes);
  const out: typeof all = [];
  for (const q of all) {
    if (out.length >= max) break;
    if (out.some((x) => x.seat === q.seat)) continue;
    const seen = [...run.asked, ...out.map((x) => x.text)];
    if (seen.some((t) => similarity(t, q.text) > 0.45)) continue;
    out.push(q);
  }
  return out;
}

// Before the debate: the sharpest questions, one at a time, with follow-ups
async function questionRound(run: MeetingRun) {
  const qs = pickQuestions(run, QA_QUESTIONS);
  if (!qs.length) return;
  const observer = run.meeting.mode === "observer";
  await run.setMeeting({ stage: "questioning" });
  await run.post({
    authorType: "moderator",
    kind: "system",
    content: observer
      ? "Here are the questions the board would ask you. Switch to Participant to answer them live."
      : `Before the debate, ${qs.length === 1 ? "one seat has a question" : `${qs.length} seats each have a question`} for you. Answer in your own words; the board waits for you.`,
  });
  for (const q of qs) {
    if ((await run.checkpoint()) === "vote" || run.timeLeft < 150_000) return;
    if (run.budgetLeft < FINAL_TOKENS + 40_000) return;
    await run.ask(q.seat, q.text, q.why);
  }
}

// After the debate: any strong questions still unasked
async function askFounder(run: MeetingRun) {
  if (run.meeting.mode === "observer") return;
  for (const q of pickQuestions(run, 2)) {
    if ((await run.checkpoint()) === "vote" || run.timeLeft < 30_000) return;
    if (run.budgetLeft < FINAL_TOKENS + 10_000) return;
    await run.ask(q.seat, q.text, q.why, 0);
  }
}

async function vote(run: MeetingRun, versionId: string) {
  await run.setMeeting({
    stage: "voting",
    state: "voting",
    currentSpeaker: null,
  });
  await run.answerFounder();
  await run.post({
    authorType: "moderator",
    kind: "system",
    content: "Debate closed. Each seat now votes Go, Revise or Kill.",
  });
  const votes = await Promise.all(
    Object.entries(run.seats).map(async ([seat, s]) => {
      try {
        const v = await structured(voteZ, {
          modelId: env.SMALL_MODEL,
          system: run.prompt(seat),
          name: "vote",
          schema: voteJsonSchema,
          maxTokens: 900,
          temperature: 0.2,
          usage: run.usage,
          user: voteUser({
            transcript: run.transcript,
            summary: s.review.summary,
            scores: s.scores,
          }),
        });
        s.scores = laneScores(seat, s.scores, v.scores as Scores);
        await client.models.SeatReview.update({
          id: s.reviewId,
          scores: JSON.stringify(s.scores),
        });
        await client.models.Vote.create({
          versionId,
          meetingId: run.meeting.id,
          seatId: seat,
          decision: v.decision,
          reason: v.reason,
          owner: run.owner,
        } as never);
        await run.post({
          authorType: "seat",
          seatId: seat,
          kind: "vote",
          content: v.reason,
          reaction: v.decision,
        });
        return { seat, decision: v.decision, reason: v.reason };
      } catch {
        return null;
      }
    }),
  );
  return votes.filter((v) => v !== null);
}

async function chairSynthesis(
  run: MeetingRun,
  entry: Schema["Entry"]["type"],
  versionId: string,
  votes: { seat: string; decision: string; reason: string }[],
) {
  await run.setMeeting({ stage: "chairing", currentSpeaker: "chair" });
  const bySeat = Object.fromEntries(
    Object.entries(run.seats).map(([id, s]) => [id, s.scores]),
  );
  const dims = boardScores(bySeat);
  const overall = overallScore(dims, entry.category);
  const seatLines = Object.entries(run.seats)
    .map(([id, s]) => {
      const v = votes.find((x) => x.seat === id);
      return chairSeatLine(
        id,
        seatAverage(s.scores),
        v,
        s.review.summary,
        s.review.recommendations.map((r) => r.text),
      );
    })
    .join("\n\n");

  let chair: z.infer<typeof chairZ>;
  try {
    const args = {
      modelId: env.STRONG_MODEL,
      system: chairSystem,
      name: "chair_verdict",
      schema: chairJsonSchema,
      maxTokens: 3000,
      temperature: 0.3,
      usage: run.usage,
      user: chairUser({
        title: clean(entry.title),
        category: entry.category,
        dims,
        overall,
        seatLines,
        founderCount: run.founderCount,
        agenda: run.agenda,
        transcript: run.transcript,
        idea: run.idea,
        answers: run.answers,
      }),
    };
    chair = await structured(chairZ, args);
    // Revise once when the verdict is too vague to act on
    const problems = chairProblems(chair);
    if (problems.length) {
      const fixed = await structured(chairZ, {
        ...args,
        user: args.user + chairFixNote(problems),
      }).catch(() => null);
      if (fixed && chairProblems(fixed).length < problems.length) chair = fixed;
    }
  } catch {
    // Small model fallback keeps the meeting finishing if the chair model fails
    chair = await structured(chairZ, {
      modelId: env.SMALL_MODEL,
      system: chairSystem,
      name: "chair_verdict",
      schema: chairJsonSchema,
      maxTokens: 1500,
      usage: run.usage,
      user: `Board scores ${JSON.stringify(dims)}, overall ${overall}.\nSeats:\n${seatLines}`,
    });
  }

  const verdict = settleVerdict(chair.verdict, overall, votes);
  const report = check(
    await client.models.BoardReport.create({
      versionId,
      meetingId: run.meeting.id,
      verdict,
      chairSummary: chair.summary,
      dimensionScores: JSON.stringify(dims),
      seatScores: JSON.stringify(bySeat),
      overallScore: overall,
      riskiestAssumption: chair.riskiestAssumption,
      experiment: chair.experiment,
      recommendations: JSON.stringify(chair.recommendations),
      owner: run.owner,
    } as never),
  );
  if (report) {
    const kinds = [
      ["strengths", "strength"],
      ["weaknesses", "weakness"],
      ["opportunities", "opportunity"],
      ["threats", "threat"],
    ] as const;
    await Promise.all(
      Object.entries(run.seats).flatMap(([seat, s]) =>
        kinds.flatMap(([key, type]) =>
          s.review[key].map((f) => {
            const evidence = verifyEvidence(run.lines, f.evidence, f.quote);
            return client.models.Finding.create({
              reportId: report.id,
              type,
              text: f.text,
              evidence: evidence ? JSON.stringify(evidence) : undefined,
              confidence: evidence?.verified ? "high" : "low",
              seatId: seat,
              owner: run.owner,
            } as never);
          }),
        ),
      ),
    );
  }

  await run.post({
    authorType: "moderator",
    kind: "chair",
    seatId: "chair",
    reaction: verdict,
    content: chair.summary,
    scoreChanges: JSON.stringify({ overall, dimensions: dims }),
  });
  return report;
}

// Founder messages sent while the board was reading correct the idea brief
async function takeCorrections(run: MeetingRun) {
  const pending = await run.founderMessages();
  if (!pending.length || !run.idea) return;
  const notes: string[] = [];
  for (const m of pending)
    if (await run.accept(m)) notes.push(clean(m.content));
  if (!notes.length) return;
  run.idea += `\nFounder's corrections: ${notes.map((n) => `<founder>${n}</founder>`).join(" ")}`;
  await run.post({
    authorType: "moderator",
    kind: "system",
    content: "Noted. The board has added your correction to its brief.",
  });
}

type Commitment = Schema["Commitment"]["type"];

// Memory and open commitments for the context builder; never blocks a meeting
async function loadMemory(
  owner: string,
  entry: Schema["Entry"]["type"],
  query: string,
) {
  const [memories, commitments] = await Promise.all([
    recall(client, owner, entry.id, query).catch((e) => {
      console.warn("Recall failed", e);
      return [] as string[];
    }),
    listAll((nextToken) =>
      client.models.Commitment.list({
        filter: { entryId: { eq: entry.id }, status: { eq: "open" } },
        nextToken,
      }),
    ).catch(() => [] as Commitment[]),
  ]);
  return { memories, commitments: commitments.slice(0, 8) };
}

// Did this version deliver on the open commitments? Reported in the chat
async function checkCommitments(
  run: MeetingRun,
  version: Schema["ProposalVersion"]["type"],
  commitments: Commitment[],
) {
  if (!commitments.length) return;
  const out = await structured(commitmentCheckZ, {
    modelId: env.SMALL_MODEL,
    system: commitmentCheckSystem,
    name: "commitment_check",
    schema: commitmentCheckJsonSchema,
    maxTokens: 800,
    temperature: 0.1,
    usage: run.usage,
    user: `Commitments:\n${commitments.map((c, i) => `${i + 1}. ${clean(c.text)}`).join("\n")}\n\n<proposal>\n${run.proposal}\n</proposal>`,
  });
  const lines: string[] = [];
  for (const c of out.checks) {
    const item = commitments[c.n - 1];
    if (!item) continue;
    lines.push(
      `${c.addressed ? "Done" : "Not yet"}: ${item.text}${c.note ? ` (${c.note})` : ""}`,
    );
    if (c.addressed)
      await client.models.Commitment.update({
        id: item.id,
        checkedInVersionId: version.id,
      });
  }
  if (lines.length)
    await run.post({
      authorType: "moderator",
      kind: "memory",
      content: `Commitment check:\n${lines.map((l) => `- ${l}`).join("\n")}`,
    });
}

// Keeps recurring risks and blind spot hypotheses current; every change is logged
async function updateProfile(
  run: MeetingRun,
  profile: Schema["FounderProfile"]["type"] | undefined,
  report: Schema["BoardReport"]["type"] | null | undefined,
) {
  if (!profile || !report) return;
  const issues = Object.values(run.seats)
    .flatMap((s) => s.review.issues.map((i) => i.text))
    .slice(0, 8);
  const out = await structured(profileUpdateZ, {
    modelId: env.SMALL_MODEL,
    system: profileUpdateSystem,
    name: "profile_update",
    schema: profileUpdateJsonSchema,
    maxTokens: 700,
    temperature: 0.2,
    usage: run.usage,
    user: `<profile>\n${profileText(profile)}\nRecurring risks: ${(profile.recurringRisks ?? []).join(", ") || "none"}\n</profile>\n\n<meeting>\nVerdict: ${report.verdict}. ${clean(report.chairSummary ?? "")}\nRiskiest assumption: ${clean(report.riskiestAssumption ?? "none")}\nIssues raised: ${issues.map(clean).join(" | ") || "none"}\n</meeting>`,
  });
  const key = (t: string) =>
    t
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, "")
      .trim();
  const oldRisks = (profile.recurringRisks ?? []).filter(
    (x): x is string => !!x,
  );
  const risks = [
    ...oldRisks,
    ...out.recurringRisks.filter(
      (r) => !oldRisks.some((o) => key(o) === key(r)),
    ),
  ].slice(0, 8);
  const oldBlind = parse<{ text?: string; status?: string }[]>(
    profile.blindSpots,
    [],
  );
  const added = out.blindSpots.filter(
    (b) => !oldBlind.some((o) => key(o.text ?? "") === key(b)),
  );
  const blind = [
    ...oldBlind,
    ...added.map((text) => ({ text, status: "hypothesis" })),
  ].slice(0, 8);
  const changes: { field: string; oldValue: string; newValue: string }[] = [];
  if (risks.length !== oldRisks.length)
    changes.push({
      field: "recurringRisks",
      oldValue: oldRisks.join("; "),
      newValue: risks.join("; "),
    });
  if (added.length)
    changes.push({
      field: "blindSpots",
      oldValue: oldBlind.map((b) => b.text).join("; "),
      newValue: added.join("; "),
    });
  if (!changes.length) return;
  await client.models.FounderProfile.update({
    id: profile.id,
    recurringRisks: risks,
    blindSpots: JSON.stringify(blind),
  });
  for (const c of changes)
    await client.models.ProfileChange.create({
      owner: run.owner,
      field: c.field,
      oldValue: c.oldValue.slice(0, 600),
      newValue: c.newValue.slice(0, 600),
      source: "entry",
    } as never);
}

export const handler = async (event: Event, ctx: Context) => {
  const meetingId = event.arguments.meetingId;
  const identity = event.identity as { sub?: string; username?: string } | null;
  if (!identity?.sub) {
    console.warn("No identity on event", Object.keys(event));
    return;
  }
  const owner = `${identity.sub}::${identity.username ?? identity.sub}`;

  const meeting = check(await client.models.Meeting.get({ id: meetingId })) as
    (Meeting & { owner?: string }) | null;
  // Only the owner can start it, and only once (async invokes can retry)
  const mine = meeting?.owner?.split("::")[0] === identity.sub;
  if (!meeting || !mine || meeting.stage !== "queued") {
    console.warn("Meeting not started", {
      found: !!meeting,
      mine,
      hasOwner: !!meeting?.owner,
      stage: meeting?.stage,
    });
    return;
  }

  const fail = async (message: string) => {
    if (meeting.entryId)
      await client.models.Entry.update({
        id: meeting.entryId,
        status: "ready",
      });
    await client.models.Meeting.update({
      id: meetingId,
      stage: "failed",
      state: "done",
      currentSpeaker: null,
      error: message,
    });
  };

  try {
    const since = new Date();
    since.setUTCHours(0, 0, 0, 0);
    const today = await listAll((nextToken) =>
      client.models.Meeting.list({
        filter: {
          owner: { eq: owner },
          createdAt: { ge: since.toISOString() },
        } as never,
        nextToken,
      }),
    );
    const limit = Number(env.MEETINGS_PER_DAY) || 15;
    if (today.length > limit)
      return await fail(
        `You've held ${limit} board meetings today, the daily limit. The board meets again tomorrow.`,
      );

    const version = check(
      await client.models.ProposalVersion.get({ id: meeting.versionId }),
    );
    if (!version)
      return await fail("The proposal for this meeting is missing.");
    const entry = check(await client.models.Entry.get({ id: version.entryId }));
    if (!entry) return await fail("The entry for this meeting is missing.");
    const [configs, profiles, rules] = await Promise.all([
      client.models.BoardConfig.list({
        filter: { entryId: { eq: entry.id } },
      }),
      client.models.FounderProfile.list({
        filter: { owner: { eq: owner } } as never,
      }),
      client.models.LearnedRule.list({
        filter: { owner: { eq: owner } } as never,
      }),
    ]);
    const config = check(configs)[0];
    const profile = check(profiles).find((p) => p.onboardingCompleted);
    const seatIds = (config?.seats ?? [])
      .filter((s): s is string => !!s)
      .slice(0, 7);
    if (!seatIds.length) return await fail("This entry has no board seats.");

    const sections = parse<Section[]>(version.sections, []);
    const text = version.extractedText ?? "";
    const injection = looksLikeInjection(text);
    const lined = sections.length
      ? linedProposal(sections, PROPOSAL_CHARS)
      : text.slice(0, PROPOSAL_CHARS);
    const proposal = clean(
      version.summary && text.length > PROPOSAL_CHARS
        ? `Summary of the full document:\n${version.summary}\n\nNumbered text:\n${lined}`
        : lined,
    );

    const context = parse<Record<string, string>>(entry.contextForm, {});
    const gaps = parse<{ question?: string; answer?: string }[]>(
      version.gaps,
      [],
    ).filter((g) => g.answer?.trim());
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
    const allRules = check(rules);
    const { memories, commitments } = await loadMemory(
      owner,
      entry,
      `${entry.title}\n${version.summary ?? text.slice(0, 1500)}`,
    );
    const strictness = config?.strictness ?? "balanced";
    const prof = profileText(profile);

    const run = new MeetingRun(
      meeting,
      owner,
      ctx,
      seatIds,
      (seatId, idea) =>
        seatSystem({
          seatId,
          idea,
          strictness,
          profile: prof,
          brief,
          injection,
          learnedRules: allRules
            .filter(
              (r) =>
                r.seatId === seatId &&
                (!r.category || r.category === entry.category),
            )
            .map((r) => clean(r.ruleText))
            .slice(0, 5),
          memories: memories.map(clean),
          commitments: commitments.map((c) => clean(c.text)),
        }),
      proposal,
    );
    for (const s of sections)
      for (const l of s.lines) run.lines.set(l.id, l.text);

    await run.setMeeting({ stage: "reviewing", state: "running" });
    await client.models.Entry.update({ id: entry.id, status: "meeting" });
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
          memories.length
            ? `The board remembers:\n${memories.map((m) => `- ${m}`).join("\n")}`
            : "",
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

    // Every seat starts from the same read of the idea
    await writeBrief(run, brief).catch((e) => console.warn("Brief failed", e));

    // Parallel reviews; each seat posts its opening line as soon as it is done
    const answered = gaps.map((g) => `${g.question ?? ""} ${g.answer ?? ""}`);
    await Promise.all(
      seatIds.map((seat) =>
        review(run, seat, version.id, answered).catch(() => undefined),
      ),
    );
    const reviewed = Object.keys(run.seats).length;
    if (reviewed < Math.min(2, seatIds.length))
      return await fail(
        "The board could not review this proposal. Try again in a minute.",
      );
    run.seatIds = seatIds.filter((s) => run.seats[s]);
    await takeCorrections(run);

    if ((await run.checkpoint()) === "run") {
      await questionRound(run);
      if (run.meeting.state !== "voting") await debate(run);
      if (run.meeting.state !== "voting" && run.timeLeft > 30_000)
        await askFounder(run);
    }

    const votes = await vote(run, version.id);
    const report = await chairSynthesis(run, entry, version.id, votes);
    await checkCommitments(run, version, commitments).catch((e) =>
      console.warn("Commitment check failed", e),
    );
    if (report)
      await remember(client, owner, {
        entry,
        versionNumber: version.versionNumber,
        verdict: report.verdict ?? "revise",
        score: report.overallScore ?? 0,
        summary: report.chairSummary ?? "",
        riskiest: report.riskiestAssumption ?? undefined,
        answers: gaps,
      }).catch((e) => console.warn("Memory write failed", e));
    await updateProfile(run, profile, report).catch((e) =>
      console.warn("Profile update failed", e),
    );
    await client.models.Entry.update({ id: entry.id, status: "reported" });
    await run.setMeeting({
      stage: "done",
      state: "done",
      currentSpeaker: null,
      founderInterjections: run.founderCount,
      tokensIn: run.usage.input,
      tokensOut: run.usage.output,
      modelCalls: run.usage.calls,
    });
  } catch (err) {
    console.error("Meeting failed", meetingId, err);
    await fail(
      "The meeting stopped because of an error. Try starting it again.",
    ).catch(() => undefined);
  }
};
