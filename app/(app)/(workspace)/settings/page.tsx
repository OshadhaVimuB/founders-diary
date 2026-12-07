import type { Metadata } from "next";
import { SettingsEditor } from "@/components/app/settings-editor";

export const metadata: Metadata = { title: "Settings · Founders Diary" };

export default function SettingsPage() {
  return <SettingsEditor />;
}
