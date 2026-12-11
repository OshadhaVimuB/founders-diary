import { redirect } from "next/navigation";
import { currentUser } from "@/lib/backend/server";

// Sends founders who have not onboarded yet to onboarding
export async function RequireProfile() {
  const me = await currentUser();
  if (!me) redirect("/login");
  const { data, error } = await me.db
    .from("founder_profiles")
    .select("onboarding_completed")
    .eq("owner_id", me.user.id)
    .maybeSingle();
  if (!error && !data?.onboarding_completed) redirect("/onboarding");
  return null;
}
