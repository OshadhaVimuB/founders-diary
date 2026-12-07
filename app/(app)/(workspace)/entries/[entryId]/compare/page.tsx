import { Suspense } from "react";
import type { Metadata } from "next";
import { PageLoading } from "@/components/app/page";
import { CompareView } from "@/components/entries/compare-view";

export const metadata: Metadata = { title: "Compare versions" };

export default function Page({
  params,
}: PageProps<"/entries/[entryId]/compare">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <CompareView params={params} />
    </Suspense>
  );
}
