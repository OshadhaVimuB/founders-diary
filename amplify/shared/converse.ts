import {
  BedrockRuntimeClient,
  ConverseCommand,
  type Message,
} from "@aws-sdk/client-bedrock-runtime";

const bedrock = new BedrockRuntimeClient();

type JsonSchema = Record<string, unknown>;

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
}: {
  modelId: string;
  system: string;
  user: string;
  name: string;
  schema: JsonSchema;
  maxTokens?: number;
  temperature?: number;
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
  const text = (second.output?.message?.content ?? [])
    .map((c) => c.text ?? "")
    .join("");
  return extractJson(text);
}
