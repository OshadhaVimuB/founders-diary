import type { Metadata } from "next";
import { OnboardingFlow } from "@/components/profile/onboarding-flow";

export const metadata: Metadata = {
  title: "Set up your board",
};

export default function OnboardingPage() {
  return <OnboardingFlow />;
}
