import type { Metadata } from "next";
import { ProsePage } from "@/components/content/prose-page";
import { privacy } from "@/lib/content/legal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy policy · Founders Diary",
  description: "What Founders Diary collects, why, who processes it, and your choices.",
};

export default function Page() {
  return (
    <ProsePage
      title="Privacy policy"
      intro="Your proposals are private. This policy explains what we collect, why, and the control you have over it."
      meta={`Last updated ${site.legalUpdated}`}
      sections={privacy}
      numbered
    />
  );
}
