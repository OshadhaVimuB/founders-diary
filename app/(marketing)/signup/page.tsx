import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/auth-page";

export const metadata: Metadata = {
  title: "Sign up",
  alternates: { canonical: "/signup" },
  robots: { index: false, follow: true },
};

export default function Page() {
  return <AuthPage mode="signUp" />;
}
