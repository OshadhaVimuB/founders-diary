import { requireUser, route } from "@/lib/backend/server";
import { streamChat, structuredReply, type ChatInput } from "@/lib/server/ai/board-chat";

export const POST = route(async (req: Request) => {
  await requireUser();
  const input = (await req.json()) as ChatInput;
  if (input.mode !== "chat") return Response.json(await structuredReply(input));
  // Streamed straight to the browser as the seat writes it
  const text = streamChat(input);
  const body = text.pipeThrough(new TextEncoderStream());
  return new Response(body, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
  });
});
