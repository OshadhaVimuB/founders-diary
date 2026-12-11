import { backend, check } from "@/lib/backend/client";
import { fromRows, type Commitment } from "@/lib/db/models";

export async function loadCommitments(entryId: string) {
  const rows = check(
    await backend()
      .from("commitments")
      .select("*")
      .eq("entry_id", entryId)
      .order("created_at"),
  );
  return fromRows<Commitment>(rows);
}
