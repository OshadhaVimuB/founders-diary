"use client";

import { useRouter } from "next/navigation";
import { signOut } from "aws-amplify/auth";
import { btn } from "@/components/landing/ui";

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      className={btn.soft}
      onClick={async () => {
        await signOut();
        router.replace("/");
      }}
    >
      Sign out
    </button>
  );
}
