import { HttpError, requireUser, route } from "@/lib/backend/server";
import { stepMeeting } from "@/lib/server/meeting/engine";

// The open meeting page calls this in a loop; each call does one short slice of work
export const POST = route(
  async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
    const { id } = await ctx.params;
    const { db } = await requireUser();
    // RLS: only the meeting's owner can drive it
    const { data } = await db.from("meetings").select("id").eq("id", id).maybeSingle();
    if (!data) throw new HttpError(404, "Meeting not found.");
    return Response.json(await stepMeeting(id, { paced: true }));
  },
);
