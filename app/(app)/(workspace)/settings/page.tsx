import type { Metadata } from "next";
import { SettingsEditor } from "@/components/app/settings-editor";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return <SettingsEditor />;
}
