"use client";

import { useCallback, useEffect, useState } from "react";
import { loadDiary, type Diary } from "@/lib/diary/api";

export function useDiary() {
  const [diary, setDiary] = useState<Diary | null>(null);
  const [error, setError] = useState(false);
  const reload = useCallback(
    () =>
      loadDiary()
        .then(setDiary)
        .catch(() => setError(true)),
    [],
  );
  useEffect(() => {
    let live = true;
    loadDiary()
      .then((d) => live && setDiary(d))
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, []);
  return { diary, error, reload };
}
