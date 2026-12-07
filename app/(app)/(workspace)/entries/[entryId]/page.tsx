import { Suspense } from "react";
import type { Metadata } from "next";
import { PageLoading } from "@/components/app/page";
import { EntryView } from "@/components/entries/entry-view";

export const metadata: Metadata = { title: "Entry" };

export default function Page({ params }: PageProps<"/entries/[entryId]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <EntryView params={params} />
    </Suspense>
  );
}
