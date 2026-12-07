import type { Metadata } from "next";
import { ProsePage } from "@/components/content/prose-page";
import { terms } from "@/lib/content/legal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of service · Founders Diary",
  description: "The terms for using Founders Diary.",
};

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
