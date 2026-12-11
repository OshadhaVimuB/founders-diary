import { HttpError, requireUser, route } from "@/lib/backend/server";
import { runIntake } from "@/lib/server/ai/intake";

export const POST = route(async (req: Request) => {
  await requireUser();
  const b = (await req.json()) as {
    text?: string;
    title?: string;
    category?: string;
    context?: string;
    profile?: string;
  };
  if (!b.text?.trim() || !b.title) throw new HttpError(400, "The proposal is empty.");
  const out = await runIntake({
    text: b.text,
    title: b.title,
    category: b.category ?? "other",
    context: b.context,
    profile: b.profile,
  });
  return Response.json(out);
});
