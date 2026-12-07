import { Suspense } from "react";
import type { Metadata } from "next";
import { PageLoading } from "@/components/app/page";
import { ReportView } from "@/components/report/report-view";

export const metadata: Metadata = { title: "Board report · Founders Diary" };

export default function Page({ params }: PageProps<"/report/[id]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <ReportView params={params} />
    </Suspense>
  );
}
