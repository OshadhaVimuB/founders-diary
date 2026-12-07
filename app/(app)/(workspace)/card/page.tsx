import type { Metadata } from "next";
import { CardPage } from "@/components/profile/card-page";

export const metadata: Metadata = { title: "Founder Card · Founders Diary" };

export default function Page() {
  return <CardPage />;
}
