import { HttpError, requireUser, route } from "@/lib/backend/server";
import { deleteKeys } from "@/lib/server/s3";

// Deletes an entry: rows cascade, then its files and the rules learned from it
export const POST = route(async (req: Request) => {
  const { db } = await requireUser();
  const { id } = (await req.json()) as { id?: string };
  if (!id) throw new HttpError(400, "Missing entry.");
  const { data: versions, error } = await db
    .from("proposal_versions")
    .select("s3_key")
    .eq("entry_id", id);
  if (error) throw new Error(error.message);
  const keys = (versions ?? []).map((v) => v.s3_key).filter((k): k is string => !!k);
  await deleteKeys(keys).catch((e) => console.warn("File delete failed", e));
  await db.from("learned_rules").delete().like("source_type", `entry:${id}:%`);
  const del = await db.from("entries").delete().eq("id", id);
  if (del.error) throw new Error(del.error.message);
  return Response.json({ ok: true });
});
