"use client";

import { useEffect, useState } from "react";
import { backend } from "@/lib/backend/client";
import { loadProfile } from "@/lib/profile/api";

export type Account = { name: string; email: string };

// One request per page load, shared by the sidebar and the mobile drawer
let pending: Promise<Account> | null = null;

function fetchAccount(): Promise<Account> {
  pending ??= Promise.all([
    backend()
      .auth.getSession()
      .then(({ data }) => ({ email: data.session?.user.email ?? undefined }))
      .catch(() => ({ email: undefined })),
    loadProfile().catch(() => ({ profile: null })),
  ]).then(([attrs, { profile }]) => {
    const email = attrs.email ?? "";
    return { name: profile?.name?.trim() || email.split("@")[0] || "", email };
  });
  return pending;
}

const EVENT = "fd:account-changed";

// Clears the cache, for example after sign out
export function resetAccount() {
  pending = null;
}

// Reloads name and email everywhere they are shown
export function refreshAccount() {
  pending = null;
  window.dispatchEvent(new Event(EVENT));
}

export function useAccount() {
  const [account, setAccount] = useState<Account | null>(null);
  useEffect(() => {
    let live = true;
    const load = () => fetchAccount().then((a) => live && setAccount(a));
    load();
    window.addEventListener(EVENT, load);
    return () => {
      live = false;
      window.removeEventListener(EVENT, load);
    };
  }, []);
  return account;
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  return (
    parts[0][0] + (parts.length > 1 ? parts.at(-1)![0] : "")
  ).toUpperCase();
}
