"use client";

import { useCallback, useEffect, useState } from "react";
import { loadDiary, type Diary } from "@/lib/diary/api";

// Last result is kept so coming back to the dashboard paints instantly
let cached: Diary | null = null;

export function useDiary() {
  const [diary, setDiary] = useState<Diary | null>(cached);
  const [error, setError] = useState(false);
  const reload = useCallback(
    () =>
      loadDiary()
        .then((d) => {
          cached = d;
          setDiary(d);
        })
        .catch(() => setError(true)),
    [],
  );
  useEffect(() => {
    let live = true;
    loadDiary()
      .then((d) => {
        cached = d;
        if (live) setDiary(d);
      })
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, []);
  return { diary, error, reload };
}
