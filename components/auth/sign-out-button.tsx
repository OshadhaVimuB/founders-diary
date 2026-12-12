"use client";

import { signOutAndLeave } from "@/lib/auth/session";
import { btn } from "@/components/landing/ui";

export function SignOutButton() {
  return (
    <button type="button" className={btn.soft} onClick={() => signOutAndLeave()}>
      Sign out
    </button>
  );
}
