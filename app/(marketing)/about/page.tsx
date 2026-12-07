import type { Metadata } from "next";
import { ProsePage } from "@/components/content/prose-page";
import { about } from "@/lib/content/company";

export const metadata: Metadata = {
  title: "About · Founders Diary",
  description: "Why we built an AI board of directors for founders, and what we believe.",
};

export default function Page() {
  return (
    <ProsePage
      title="A board for every founder"
      intro="Founders Diary gives you a board that reads the whole proposal, disagrees with itself, and remembers your journey."
      sections={about}
    />
  );
}
