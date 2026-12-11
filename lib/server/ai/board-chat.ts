import "server-only";
import { createAmazonBedrock } from "@ai-sdk/amazon-bedrock";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";
import { streamText } from "ai";
import { z } from "zod";
import { DIMENSIONS, clampScore } from "@/lib/scoring";
import { BEDROCK_REGION } from "./bedrock";
import { callTool } from "./converse";
import { MODELS } from "./models";
import { seatSystem } from "./prompts";

const env = { MODEL_ID: MODELS.small };

const provider = createAmazonBedrock({
  region: BEDROCK_REGION,
  credentialProvider: fromNodeProviderChain(),
});

const ctxZ = z.object({
  profile: z.string().max(3000).catch(""),
  proposal: z.string().max(8000).catch(""),
  strictness: z.string().catch("balanced"),
  seatSummary: z.string().max(1500).catch(""),
  scores: z.record(z.string(), z.number()).catch({}),
  target: z.string().max(1200).catch(""),
  history: z
    .array(z.object({ role: z.enum(["founder", "seat"]), text: z.string().max(1200) }))
    .max(10)
    .catch([]),
});

const change = {
  type: "object",
  properties: {
    dimension: { type: "string", enum: [...DIMENSIONS] },
    to: { type: "integer", minimum: 0, maximum: 100 },
    reason: { type: "string" },
  },
  required: ["dimension", "to", "reason"],
};

const answerSchema = {
  type: "object",
  properties: {
    reply: { type: "string" },
    changes: { type: "array", items: change, maxItems: 3 },
  },
  required: ["reply"],
};

const challengeSchema = {
  type: "object",
  properties: {
    outcome: { type: "string", enum: ["defend", "soften", "withdraw"] },
    reply: { type: "string" },
  },
  required: ["outcome", "reply"],
};

const outZ = z.object({
  reply: z.string().trim().max(900),
  outcome: z.enum(["defend", "soften", "withdraw"]).optional(),
  changes: z
    .array(
      z.object({
        dimension: z.enum(DIMENSIONS),
        to: z.coerce.number(),
        reason: z.string().max(300).catch(""),
      }),
    )
    .catch([]),
});

const TASKS = {
  chat: "The founder is talking to you privately. Answer as your seat in one to four sentences. Stay honest: do not flatter, and do not change your view without a reason.",
  answer:
    "The founder is answering a question you asked in the report. If the answer is specific and convincing, raise the scores it supports and say why. If it is vague, push back and say exactly what is missing. Only change dimensions your seat can judge, at most three, by no more than 25 points each. Return an empty changes list when nothing should move.",
  challenge:
    "The founder is arguing against one of your findings. Judge the argument on its facts. Defend the finding if the argument is weak or only restates hope. Soften it if part is fair. Withdraw it only if the founder shows it is wrong. Never concede to pressure alone.",
} as const;

export type ChatInput = {
  mode: string;
  seatId: string;
  message: string;
  context: unknown;
};

function prepare({ mode, seatId, message, context }: ChatInput) {
  if (!(mode in TASKS)) throw new Error("Unknown mode");
  const text = message.trim().slice(0, 1200);
  if (!text) throw new Error("Message is empty");
  const c = ctxZ.parse(context ?? {});
  const task = TASKS[mode as keyof typeof TASKS];
  const system = seatSystem({
    seatId,
    strictness: c.strictness,
    profile: c.profile,
    brief: `<proposal>\n${c.proposal}\n</proposal>\nYour review summary: ${c.seatSummary}\nYour current scores: ${JSON.stringify(c.scores)}`,
    learnedRules: [],
    injection: false,
  });
  const history = c.history
    .map((h) => `${h.role === "founder" ? "Founder" : "You"}: ${h.text}`)
    .join("\n");
  const user = [
    c.target ? `About: ${c.target}` : "",
    history ? `Conversation so far:\n${history}` : "",
    `The founder says: <founder>${text}</founder>`,
    task,
  ]
    .filter(Boolean)
    .join("\n\n");
  return { system, user, c };
}

// A private chat reply, streamed as plain text
export function streamChat(input: ChatInput) {
  const { system, user } = prepare(input);
  const result = streamText({
    model: provider(env.MODEL_ID),
    system: `${system}\nReply in one to four sentences of plain text, in character. No lists, no JSON.`,
    prompt: user,
    temperature: 0.4,
    maxOutputTokens: 600,
  });
  return result.textStream;
}

// Answer and challenge replies: structured, with score changes or an outcome
export async function structuredReply(input: ChatInput) {
  const { system, user, c } = prepare(input);
  const mode = input.mode;
  const out = outZ.parse(
    await callTool({
      modelId: env.MODEL_ID,
      system,
      user,
      name: "board_reply",
      schema: mode === "answer" ? answerSchema : challengeSchema,
      maxTokens: 800,
      temperature: 0.4,
    }),
  );
  const changes = out.changes.slice(0, 3).flatMap((x) => {
    const from = clampScore(c.scores[x.dimension]);
    const to = Math.max(from - 25, Math.min(from + 25, clampScore(x.to)));
    return to === from ? [] : [{ dimension: x.dimension, from, to, reason: x.reason }];
  });
  return {
    reply: out.reply,
    outcome: mode === "challenge" ? (out.outcome ?? "defend") : undefined,
    changes: mode === "answer" ? changes : [],
  };
}
