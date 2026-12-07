import {
  BedrockRuntimeClient,
  InvokeModelCommand,
} from "@aws-sdk/client-bedrock-runtime";

export const EMBED_MODEL = "amazon.titan-embed-text-v2:0";
const bedrock = new BedrockRuntimeClient();

// Unit-length vector, so a dot product is the cosine similarity
export async function embed(text: string): Promise<number[]> {
  const res = await bedrock.send(
    new InvokeModelCommand({
      modelId: EMBED_MODEL,
      contentType: "application/json",
      accept: "application/json",
      body: JSON.stringify({
        inputText: text.slice(0, 8000),
        dimensions: 256,
        normalize: true,
      }),
    }),
  );
  const out = JSON.parse(new TextDecoder().decode(res.body)) as {
    embedding: number[];
  };
  return out.embedding;
}

export const cosine = (a: number[], b: number[]) =>
  a.reduce((sum, x, i) => sum + x * (b[i] ?? 0), 0);
