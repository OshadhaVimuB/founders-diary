import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ProsePage } from "@/components/content/prose-page";
import { cookies } from "@/lib/content/legal";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Cookies",
  description: "The few cookies Founders Diary uses, and why.",
  path: "/cookies",
});

export default function Page() {
  return (
    <ProsePage
      title="Cookies"
      intro="We keep this simple: only what the app needs to work."
      meta={`Last updated ${site.legalUpdated}`}
      sections={cookies}
    />
  );
}
