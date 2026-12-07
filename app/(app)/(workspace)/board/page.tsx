import type { Metadata } from "next";
import { BoardEditor } from "@/components/app/board-editor";

export const metadata: Metadata = { title: "Your board · Founders Diary" };

export default function BoardPage() {
  return <BoardEditor />;
}
