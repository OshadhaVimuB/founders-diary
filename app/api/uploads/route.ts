import { HttpError, requireUser, route } from "@/lib/backend/server";
import { MAX_UPLOAD_BYTES, keyFor, uploadUrl } from "@/lib/server/s3";

export const POST = route(async (req: Request) => {
  const { user, db } = await requireUser();
  const b = (await req.json()) as {
    entryId?: string;
    versionNumber?: number;
    fileName?: string;
    contentType?: string;
    size?: number;
  };
  if (!b.entryId || !b.fileName) throw new HttpError(400, "Missing file details.");
  if ((b.size ?? 0) > MAX_UPLOAD_BYTES) throw new HttpError(413, "Files can be up to 10 MB.");
  // RLS: the entry must belong to the caller
  const { data } = await db.from("entries").select("id").eq("id", b.entryId).maybeSingle();
  if (!data) throw new HttpError(404, "Entry not found.");
  const key = keyFor(user.id, b.entryId, b.versionNumber ?? 1, b.fileName);
  const url = await uploadUrl(key, b.contentType || "application/octet-stream");
  return Response.json({ url, key });
});
