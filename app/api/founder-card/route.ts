import { HttpError, requireUser, route } from "@/lib/backend/server";
import { draftFounderCard } from "@/lib/server/ai/founder-card";

export const POST = route(async (req: Request) => {
  await requireUser();
  const { profile } = (await req.json()) as { profile?: string };
  if (!profile?.trim()) throw new HttpError(400, "The profile is empty.");
  return Response.json(await draftFounderCard(profile));
});
