import { Suspense } from "react";
import type { Metadata } from "next";
import { PageLoading } from "@/components/app/page";
import { MeetingRoom } from "@/components/meeting/meeting-room";

export const metadata: Metadata = { title: "Board meeting · Founders Diary" };

export default function Page({ params }: PageProps<"/meeting/[id]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <MeetingRoom params={params} />
    </Suspense>
  );
}
