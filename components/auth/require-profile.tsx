import { io } from "next/cache";
import { redirect } from "next/navigation";
import { cookieClient } from "@/lib/amplify/server";

// Sends founders who have not onboarded yet to onboarding
export async function RequireProfile() {
  // Amplify reads the clock before cookies; keep this per request
  await io();
  const { data, errors } = await cookieClient.models.FounderProfile.list({
    selectionSet: ["id", "onboardingCompleted"],
  });
  if (!errors && !data.some((p) => p.onboardingCompleted))
    redirect("/onboarding");
  return null;
}
