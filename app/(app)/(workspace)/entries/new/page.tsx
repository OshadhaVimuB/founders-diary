import type { Metadata } from "next";
import { NewEntryFlow } from "@/components/entries/new-entry-flow";

export const metadata: Metadata = { title: "New entry · Founders Diary" };

export default function Page() {
  return <NewEntryFlow />;
}
