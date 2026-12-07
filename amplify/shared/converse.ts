import {
  BedrockRuntimeClient,
  ConverseCommand,
  type Message,
} from "@aws-sdk/client-bedrock-runtime";

const bedrock = new BedrockRuntimeClient();

type JsonSchema = Record<string, unknown>;

// Running token totals for one meeting or request
export type Usage = { input: number; output: number; calls: number };
export const newUsage = (): Usage => ({ input: 0, output: 0, calls: 0 });

function track(
  usage: Usage | undefined,
  u?: { inputTokens?: number; outputTokens?: number },
) {
  if (!usage) return;
  usage.input += u?.inputTokens ?? 0;
  usage.output += u?.outputTokens ?? 0;
  usage.calls += 1;
}

// Pulls a JSON object out of a text reply, ignoring reasoning or fences
export function extractJson(text: string): unknown {
  const cleaned = text.replace(/<think>[\s\S]*?<\/think>/g, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("No JSON in model reply");
  return JSON.parse(cleaned.slice(start, end + 1));
}

// Structured output: forces one tool call, falls back to JSON in text
export async function callTool({
  modelId,
  system,
  user,
  name,
  schema,
  maxTokens = 1500,
  temperature = 0.3,
  usage,
}: {
  modelId: string;
  system: string;
  user: string;
  name: string;
  schema: JsonSchema;
  maxTokens?: number;
  temperature?: number;
  usage?: Usage;
}): Promise<unknown> {
  const messages: Message[] = [{ role: "user", content: [{ text: user }] }];
  const first = await bedrock.send(
    new ConverseCommand({
      modelId,
      system: [{ text: system }],
      messages,
      inferenceConfig: { maxTokens, temperature },
      toolConfig: {
        tools: [
          {
            toolSpec: {
              name,
              description: `Return the ${name} result`,
              inputSchema: { json: schema as never },
            },
          },
        ],
        toolChoice: { tool: { name } },
      },
    }),
  );
  track(usage, first.usage);
  const content = first.output?.message?.content ?? [];
  const tool = content.find((c) => c.toolUse)?.toolUse?.input;
  if (tool) return tool;

  const second = await bedrock.send(
    new ConverseCommand({
      modelId,
      system: [
        {
          text: `${system}\n\nReply with one JSON object matching this schema and nothing else:\n${JSON.stringify(schema)}`,
        },
      ],
      messages,
      inferenceConfig: { maxTokens, temperature },
    }),
  );
  track(usage, second.usage);
  const text = (second.output?.message?.content ?? [])
    .map((c) => c.text ?? "")
    .join("");
  return extractJson(text);
}
