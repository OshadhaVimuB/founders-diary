import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ProsePage } from "@/components/content/prose-page";
import { contact } from "@/lib/content/company";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "How to reach us for help, feedback, data requests or security reports.",
  path: "/contact",
});

export default function Page() {
  return (
    <ProsePage
      title="Contact"
      intro="Questions, feedback, data requests or a problem to report. We are a small team and we read everything."
      sections={contact}
    />
  );
}
