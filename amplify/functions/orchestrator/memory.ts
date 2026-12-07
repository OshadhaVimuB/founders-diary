import type { generateClient } from "aws-amplify/data";
import type { Schema } from "../../data/resource";
import { cosine, embed } from "../../shared/embed";

type Client = ReturnType<typeof generateClient<Schema>>;

const MIN_SIMILARITY = 0.25;

async function listChunks(client: Client, owner: string) {
  const out: Schema["MemoryChunk"]["type"][] = [];
  let token: string | null | undefined;
  do {
    const res = await client.models.MemoryChunk.list({
      filter: { owner: { eq: owner } } as never,
      nextToken: token,
    });
    out.push(...(res.data ?? []));
    token = res.nextToken;
  } while (token);
  return out;
}

const vector = (raw?: string | null) => {
  try {
    const v = JSON.parse(raw ?? "[]");
    return Array.isArray(v) ? (v as number[]) : [];
  } catch {
    return [];
  }
};

// Same-entry memories always, then the closest others by cosine similarity
export async function recall(
  client: Client,
  owner: string,
  entryId: string,
  query: string,
  k = 4,
): Promise<string[]> {
  const chunks = await listChunks(client, owner);
  if (!chunks.length) return [];
  const own = chunks.filter((c) => c.sourceId === entryId).map((c) => c.text);
  const rest = chunks.filter((c) => c.sourceId !== entryId);
  if (!rest.length) return own.slice(0, k);
  const q = await embed(query);
  const near = rest
    .map((c) => ({ text: c.text, score: cosine(q, vector(c.embeddingRef)) }))
    .filter((c) => c.score >= MIN_SIMILARITY)
    .sort((a, b) => b.score - a.score)
    .map((c) => c.text);
  return [...own, ...near].slice(0, k);
}

type Remember = {
  entry: Schema["Entry"]["type"];
  versionNumber: number;
  verdict: string;
  score: number;
  summary: string;
  riskiest?: string;
  answers: { question?: string; answer?: string }[];
};

// Replaces what the board remembers about an entry: decision and founder answers
export async function remember(client: Client, owner: string, m: Remember) {
  const old = (await listChunks(client, owner)).filter(
    (c) => c.sourceId === m.entry.id,
  );
  await Promise.all(
    old.map((c) => client.models.MemoryChunk.delete({ id: c.id })),
  );
  const title = m.entry.title;
  const items = [
    {
      sourceType: "decision",
      text: `Entry "${title}" (${m.entry.category ?? "other"}), version ${m.versionNumber}: the board voted ${m.verdict} at ${m.score}/100. ${m.summary}${m.riskiest ? ` Riskiest assumption: ${m.riskiest}` : ""}`,
    },
    ...m.answers
      .filter((a) => a.answer?.trim())
      .map((a) => ({
        sourceType: "answer",
        text: `On "${title}", asked "${a.question ?? ""}" the founder answered: ${a.answer}`,
      })),
  ];
  for (const item of items) {
    const vec = await embed(item.text);
    await client.models.MemoryChunk.create({
      sourceType: item.sourceType,
      sourceId: m.entry.id,
      text: item.text.slice(0, 1500),
      embeddingRef: JSON.stringify(vec.map((x) => Number(x.toFixed(4)))),
      owner,
    } as never);
  }
}
