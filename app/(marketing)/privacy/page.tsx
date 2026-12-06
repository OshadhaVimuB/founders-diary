import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/landing/placeholder-page";

export const metadata: Metadata = { title: "Privacy · Founders Diary" };

// Placeholder until Phase 2 adds Amplify auth and real pages
export default function Page() {
  return (
    <PlaceholderPage
      title="Privacy"
      body="Proposals are private by default, and you can delete any entry and all derived data at any time. The full privacy policy will be published before launch."
    />
  );
}
