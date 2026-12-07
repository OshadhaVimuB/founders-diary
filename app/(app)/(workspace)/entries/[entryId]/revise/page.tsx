import { Suspense } from "react";
import type { Metadata } from "next";
import { PageLoading } from "@/components/app/page";
import { ReviseFlow } from "@/components/entries/revise-flow";

export const metadata: Metadata = { title: "Revise · Founders Diary" };

export default function Page({
  params,
}: PageProps<"/entries/[entryId]/revise">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <ReviseFlow params={params} />
    </Suspense>
  );
}
