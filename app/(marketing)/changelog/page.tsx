import type { Metadata } from "next";
import { ProsePage } from "@/components/content/prose-page";
import { changelog } from "@/lib/content/company";

export const metadata: Metadata = {
  title: "Changelog · Founders Diary",
  description: "What is new in Founders Diary.",
};

export default function Page() {
  return (
    <ProsePage
      title="Changelog"
      intro="What we have shipped during the beta, newest first."
      sections={changelog}
    />
  );
}
