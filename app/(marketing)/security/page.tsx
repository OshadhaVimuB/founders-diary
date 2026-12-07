import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ProsePage } from "@/components/content/prose-page";
import { security } from "@/lib/content/legal";

export const metadata: Metadata = pageMetadata({
  title: "Security",
  description: "How Founders Diary protects your proposals and data.",
  path: "/security",
});

export default function Page() {
  return (
    <ProsePage
      title="Security"
      intro="Your proposals are unfinished and sensitive. Here is how we keep them private."
      sections={security}
    />
  );
}
