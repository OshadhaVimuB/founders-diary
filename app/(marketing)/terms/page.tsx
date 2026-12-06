import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/landing/placeholder-page";

export const metadata: Metadata = { title: "Terms · Founders Diary" };

// Placeholder until Phase 2 adds Amplify auth and real pages
export default function Page() {
  return (
    <PlaceholderPage
      title="Terms"
      body="The board gives structured guidance, not legal or financial advice. Full terms will be published before launch."
    />
  );
}
