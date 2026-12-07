import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ProsePage } from "@/components/content/prose-page";
import { terms } from "@/lib/content/legal";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Terms of service",
  description: "The terms for using Founders Diary.",
  path: "/terms",
});

export default function Page() {
  return (
    <ProsePage
      title="Terms of service"
      intro="The rules for using Founders Diary, in plain language."
      meta={`Last updated ${site.legalUpdated}`}
      sections={terms}
      numbered
    />
  );
}
