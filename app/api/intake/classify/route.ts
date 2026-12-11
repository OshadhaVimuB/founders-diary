import { requireUser, route } from "@/lib/backend/server";
import { classify } from "@/lib/server/ai/intake";

export const POST = route(async (req: Request) => {
  await requireUser();
  const { text } = (await req.json()) as { text?: string };
  const category = text?.trim() ? await classify(text.slice(0, 6000)) : null;
  return Response.json({ category });
});
