import type { Metadata } from "next";
import { ProfileEditor } from "@/components/profile/profile-editor";

export const metadata: Metadata = { title: "Profile · Founders Diary" };

export default function ProfilePage() {
  return <ProfileEditor />;
}
