import { callTool, extractJson, newUsage, type Usage } from "../../amplify/shared/converse";
import { MODELS } from "../../amplify/shared/models";
import type { z } from "zod";
import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";

export const SEAT_MODEL = process.env.SEAT_MODEL ?? MODELS.small;
export const CHAIR_MODEL = process.env.CHAIR_MODEL ?? MODELS.strong;
export const JUDGE_MODEL = process.env.JUDGE_MODEL ?? "zai.glm-5";

const bedrock = new BedrockRuntimeClient({ region: "us-east-1" });

// Tool usage totals per stage
export const stageUsage: Record<string, Usage> = {};
export const usageFor = (stage: string) => (stageUsage[stage] ??= newUsage());
export const stageMs: Record<string, number[]> = {};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Retries throttling and transient errors
export async function retry<T>(fn: () => Promise<T>, tries = 5): Promise<T> {
  for (let i = 0; ; i++) {
    try {
      return await fn();
    } catch (e) {
      const msg = String(e);
      if (i >= tries || !/Throttl|Too many|timeout|ECONN|HTTP2|STREAM|socket|503|500|ModelNotReady|Internal|Unavailable/i.test(msg)) throw e;
      await sleep(1500 * 2 ** i + Math.random() * 500);
    }
  }
}

// Same retry-on-validation as the orchestrator's structured()
export async function structured<T extends z.ZodType>(
  stage: string,
  zod: T,
  args: Omit<Parameters<typeof callTool>[0], "usage">,
): Promise<{ data: z.infer<T>; retried: boolean }> {
  const usage = usageFor(stage);
  const t = Date.now();
  const first = await retry(() => callTool({ ...args, usage }));
  const ok = zod.safeParse(first);
  (stageMs[stage] ??= []).push(Date.now() - t);
  if (ok.success) return { data: ok.data, retried: false };
  const again = await retry(() =>
    callTool({
      ...args,
      usage,
      user: `${args.user}\n\nYour last reply failed validation: ${ok.error.issues
        .slice(0, 3)
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join("; ")}. Reply again with every required field.`,
    }),
  );
  return { data: zod.parse(again), retried: true };
}

// Runs tasks with a concurrency cap
export async function pool<T, R>(items: T[], n: number, fn: (x: T, i: number) => Promise<R>) {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    }),
  );
  return out;
}

// Judge call: plain text JSON from GLM
export async function judge(system: string, user: string, maxTokens = 900): Promise<unknown> {
  const usage = usageFor("judge");
  for (let attempt = 0; attempt < 3; attempt++) {
    const r = await retry(() =>
      bedrock.send(
        new ConverseCommand({
          modelId: JUDGE_MODEL,
          system: [{ text: `${system}\nReply with one JSON object and nothing else.` }],
          messages: [{ role: "user", content: [{ text: user }] }],
          inferenceConfig: { maxTokens, temperature: 0 },
        }),
      ),
    );
    usage.input += r.usage?.inputTokens ?? 0;
    usage.output += r.usage?.outputTokens ?? 0;
    usage.calls += 1;
    const text = (r.output?.message?.content ?? []).map((c) => c.text ?? "").join("");
    try {
      return extractJson(text);
    } catch {
      /* retry */
    }
  }
  return null;
}
