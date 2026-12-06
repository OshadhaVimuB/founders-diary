import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/auth-page";

export const metadata: Metadata = { title: "Sign up · Founders Diary" };

export default function Page() {
  return <AuthPage mode="signUp" />;
}
