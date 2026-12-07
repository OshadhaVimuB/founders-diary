import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ProsePage } from "@/components/content/prose-page";
import { changelog } from "@/lib/content/company";

export const metadata: Metadata = pageMetadata({
  title: "Changelog",
  description: "What is new in Founders Diary.",
  path: "/changelog",
});

export default function Page() {
  return (
    <ProsePage
      title="Changelog"
      intro="What we have shipped during the beta, newest first."
      sections={changelog}
    />
  );
}
