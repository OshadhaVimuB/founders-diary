import type { Metadata } from "next";
import { ProsePage } from "@/components/content/prose-page";
import { security } from "@/lib/content/legal";

export const metadata: Metadata = {
  title: "Security · Founders Diary",
  description: "How Founders Diary protects your proposals and data.",
};

export default function Page() {
  return (
    <ProsePage
      title="Security"
      intro="Your proposals are unfinished and sensitive. Here is how we keep them private."
      sections={security}
    />
  );
}
