import type { Metadata } from "next";
import { ProsePage } from "@/components/content/prose-page";
import { cookies } from "@/lib/content/legal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cookies · Founders Diary",
  description: "The few cookies Founders Diary uses, and why.",
};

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
