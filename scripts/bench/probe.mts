import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";
const c = new BedrockRuntimeClient({ region: "us-east-1" });
for (const id of ["zai.glm-5", "nvidia.nemotron-super-3-120b"]) {
  const t = Date.now();
  try {
    const r = await c.send(new ConverseCommand({ modelId: id, messages: [{ role: "user", content: [{ text: "Reply with the single word ok." }] }], inferenceConfig: { maxTokens: 200 } }));
    console.log(id, "OK", Date.now() - t, "ms", JSON.stringify(r.output?.message?.content).slice(0, 120), r.usage);
  } catch (e) { console.log(id, "FAIL", String(e).slice(0, 200)); }
}
