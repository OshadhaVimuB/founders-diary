import { redirect } from "next/navigation";
import { currentUser } from "@/lib/backend/server";

// Sends founders who have not onboarded yet to onboarding
export async function RequireProfile() {
  const me = await currentUser();
  // A cookie the backend no longer accepts: ?expired stops the proxy bouncing back
  if (!me) redirect("/login?expired=1");
  const { data, error } = await me.db
    .from("founder_profiles")
    .select("onboarding_completed")
    .eq("owner_id", me.user.id)
    .maybeSingle();
  if (!error && !data?.onboarding_completed) redirect("/onboarding");
  return null;
}
