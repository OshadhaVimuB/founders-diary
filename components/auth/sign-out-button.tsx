"use client";

import { useRouter } from "next/navigation";
import { backend } from "@/lib/backend/client";
import { btn } from "@/components/landing/ui";

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      className={btn.soft}
      onClick={async () => {
        await backend().auth.signOut();
        router.replace("/");
      }}
    >
      Sign out
    </button>
  );
}
