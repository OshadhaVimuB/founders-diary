import {
  BedrockRuntimeClient,
  ConverseCommand,
  type Message,
  type ToolConfiguration,
} from "@aws-sdk/client-bedrock-runtime";
import { z } from "zod";
import { env } from "$amplify/env/founder-card";
import type { Schema } from "../../data/resource";
import { FOUNDER_CARD_PROMPT, JSON_FALLBACK } from "./prompt";

const bedrock = new BedrockRuntimeClient();

const SEATS = ["ceo", "cto", "cfo", "cmo", "legal", "customer", "investor"];
const TITLES = [
  "The Builder",
  "The Visionary",
  "The Hustler",
  "The Strategist",
  "The Operator",
  "The Changemaker",
  "The Creator",
];

const line = z.string().trim().max(200);
const stat = z.coerce
  .number()
  .catch(50)
  .transform((n) => Math.max(20, Math.min(85, Math.round(n))));

// Tolerant parse: bad fields fall back instead of failing the whole card
const cardSchema = z.object({
  archetype: line.catch(""),
  archetypeTitle: z
    .string()
    .catch("")
    .transform((t) => (TITLES.includes(t) ? t : "The Builder")),
  strengths: z
    .array(line)
    .catch([])
    .transform((a) => a.filter(Boolean).slice(0, 3)),
  blindSpots: z
    .array(line)
    .catch([])
    .transform((a) => a.filter(Boolean).slice(0, 3)),
  recommendedSeats: z
    .array(z.string())
    .catch([])
    .transform((a) =>
      [...new Set(a.map((s) => s.toLowerCase()))].filter((s) =>
        SEATS.includes(s),
      ),
    ),
  strictness: z
    .string()
    .catch("balanced")
    .transform((s) =>
      ["mentor", "balanced", "shark"].includes(s) ? s : "balanced",
    ),
  vision: stat,
  build: stat,
  money: stat,
  market: stat,
  hustle: stat,
  resilience: stat,
  signatureMove: line.catch(""),
  kryptonite: line.catch(""),
  summary: z.string().trim().max(600).catch(""),
});

// Pulls the JSON object out of the reply, ignoring any reasoning or fences
function extractJson(text: string): unknown {
  const cleaned = text.replace(/<think>[\s\S]*?<\/think>/g, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("No JSON in model reply");
  return JSON.parse(cleaned.slice(start, end + 1));
}

const str = { type: "string" };
const list = { type: "array", items: { type: "string" } };
const int = { type: "integer" };
const properties = {
  archetype: str,
  archetypeTitle: str,
  strengths: list,
  blindSpots: list,
  recommendedSeats: list,
  strictness: str,
  vision: int,
  build: int,
  money: int,
  market: int,
  hustle: int,
  resilience: int,
  signatureMove: str,
  kryptonite: str,
  summary: str,
};

// Forced tool call gives structured output
const toolConfig: ToolConfiguration = {
  tools: [
    {
      toolSpec: {
        name: "founder_card",
        description: "Return the Founder Card",
        inputSchema: {
          json: {
            type: "object",
            properties,
            required: Object.keys(properties),
          },
        },
      },
    },
  ],
  toolChoice: { tool: { name: "founder_card" } },
};

async function ask(
  messages: Message[],
  system: string,
  tools?: ToolConfiguration,
) {
  const res = await bedrock.send(
    new ConverseCommand({
      modelId: env.MODEL_ID,
      system: [{ text: system }],
      messages,
      inferenceConfig: { maxTokens: 1500, temperature: 0.5 },
      toolConfig: tools,
    }),
  );
  const content = res.output?.message?.content ?? [];
  const tool = content.find((c) => c.toolUse)?.toolUse?.input;
  const text = content.map((c) => c.text ?? "").join("");
  return { tool, text };
}

type Handler = Schema["generateFounderCard"]["functionHandler"];

export const handler: Handler = async (event) => {
  const profile = event.arguments.profile.slice(0, 6000);
  const messages: Message[] = [{ role: "user", content: [{ text: profile }] }];

  const first = await ask(messages, FOUNDER_CARD_PROMPT, toolConfig);
  if (first.tool) return cardSchema.parse(first.tool);

  // Fallback: ask for JSON in plain text
  const second = await ask(
    messages,
    `${FOUNDER_CARD_PROMPT}\n\n${JSON_FALLBACK}`,
  );
  return cardSchema.parse(extractJson(second.text));
};
