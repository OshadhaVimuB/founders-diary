"use client";

import { useCallback, useEffect, useState } from "react";
import type { FounderCard, FounderProfile } from "@/lib/amplify/data";
import { loadProfile } from "@/lib/profile/api";

export type ProfileData = { profile: FounderProfile; card: FounderCard | null };

// Loads the signed-in founder's profile and card for client pages
// Last result is kept so revisiting a page paints instantly
let cached: ProfileData | null | undefined;

export function useProfile() {
  const [data, setData] = useState<ProfileData | null | undefined>(cached);
  const [error, setError] = useState(false);

  const reload = useCallback(async () => {
    try {
      const { profile, card } = await loadProfile();
      cached = profile ? { profile, card } : null;
      setData(cached);
      setError(false);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    let live = true;
    loadProfile()
      .then(({ profile, card }) => {
        cached = profile ? { profile, card } : null;
        if (live) setData(cached);
      })
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, []);

  return { data, error, reload };
}
