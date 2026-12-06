import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/auth-page";

export const metadata: Metadata = { title: "Log in · Founders Diary" };

export default function Page() {
  return <AuthPage mode="signIn" />;
}
