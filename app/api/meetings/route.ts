import { HttpError, requireUser, route } from "@/lib/backend/server";

const MEETINGS_PER_DAY = Number(process.env.MEETINGS_PER_DAY) || 15;

// Creates a meeting; the meeting page then drives it with /step
export const POST = route(async (req: Request) => {
  const { db } = await requireUser();
  const b = (await req.json()) as { entryId?: string; versionId?: string; mode?: string };
  if (!b.entryId || !b.versionId) throw new HttpError(400, "Missing proposal.");
  const mode = ["observer", "participant", "chair"].includes(b.mode ?? "") ? b.mode! : "participant";
  const since = new Date();
  since.setUTCHours(0, 0, 0, 0);
  const { count } = await db
    .from("meetings")
    .select("id", { count: "exact", head: true })
    .gte("created_at", since.toISOString());
  if ((count ?? 0) >= MEETINGS_PER_DAY)
    throw new HttpError(
      429,
      `You've held ${MEETINGS_PER_DAY} board meetings today, the daily limit. The board meets again tomorrow.`,
    );
  // RLS: the version must be the caller's
  const { data: version } = await db
    .from("proposal_versions")
    .select("id")
    .eq("id", b.versionId)
    .eq("entry_id", b.entryId)
    .maybeSingle();
  if (!version) throw new HttpError(404, "Proposal not found.");
  const { data, error } = await db
    .from("meetings")
    .insert({
      version_id: b.versionId,
      entry_id: b.entryId,
      mode,
      state: "running",
      stage: "queued",
      founder_interjections: 0,
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return Response.json({ id: data.id });
});
