"use client";

import { useEffect, useState } from "react";
import { backend } from "@/lib/backend/client";
import { resetAccount } from "@/components/app/use-account";

const EVENT = "fd:auth-changed";

// Tells mounted components the session changed
export function notifyAuthChanged() {
  window.dispatchEvent(new Event(EVENT));
}

// Full page load so the proxy, server pages and header all see the new session
export function goTo(path: string) {
  window.location.replace(path);
}

export async function signOutAndLeave(path = "/") {
  await backend()
    .auth.signOut()
    .catch(() => undefined);
  resetAccount();
  notifyAuthChanged();
  goTo(path);
}

// null while checking, then whether this browser is signed in
export function useSignedIn() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  useEffect(() => {
    let live = true;
    const check = () =>
      backend()
        .auth.getSession()
        .then(({ data }) => live && setSignedIn(!!data.session))
        .catch(() => live && setSignedIn(false));
    check();
    window.addEventListener(EVENT, check);
    return () => {
      live = false;
      window.removeEventListener(EVENT, check);
    };
  }, []);
  return signedIn;
}
