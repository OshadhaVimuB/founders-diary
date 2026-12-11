import { HttpError, requireUser, route } from "@/lib/backend/server";
import { downloadUrl } from "@/lib/server/s3";

export const POST = route(async (req: Request) => {
  const { db } = await requireUser();
  const { key } = (await req.json()) as { key?: string };
  if (!key) throw new HttpError(400, "Missing file.");
  // Only a key recorded on one of the caller's versions
  const { data } = await db.from("proposal_versions").select("id").eq("s3_key", key).maybeSingle();
  if (!data) throw new HttpError(404, "File not found.");
  return Response.json({ url: await downloadUrl(key) });
});
