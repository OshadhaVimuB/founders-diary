"use client";

import { useCallback, useEffect, useState } from "react";
import type { FounderCard, FounderProfile } from "@/lib/amplify/data";
import { loadProfile } from "@/lib/profile/api";

export type ProfileData = { profile: FounderProfile; card: FounderCard | null };

// Loads the signed-in founder's profile and card for client pages
export function useProfile() {
  const [data, setData] = useState<ProfileData | null | undefined>(undefined);
  const [error, setError] = useState(false);

  const reload = useCallback(async () => {
    try {
      const { profile, card } = await loadProfile();
      setData(profile ? { profile, card } : null);
      setError(false);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    let live = true;
    loadProfile()
      .then(
        ({ profile, card }) =>
          live && setData(profile ? { profile, card } : null),
      )
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, []);

  return { data, error, reload };
}
