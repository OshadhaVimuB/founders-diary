"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  loadLive,
  loadMeeting,
  stepMeeting,
  type MeetingData,
} from "@/lib/meetings/api";

// Ask the server again at least this often, so the scheduler leaves an open tab alone
const MAX_GAP_MS = 20_000;

// Meeting data kept fresh by polling, with the page driving the meeting step by step
export function useMeeting(id: string) {
  const [data, setData] = useState<MeetingData | null | undefined>(undefined);
  const [error, setError] = useState(false);
  const nudge = useRef<() => void>(() => undefined);

  useEffect(() => {
    let live = true;
    loadMeeting(id)
      .then((d) => live && setData(d))
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, [id]);

  const refresh = useCallback(async () => {
    const live = await loadLive(id);
    const meeting = live.meeting;
    if (meeting) setData((d) => (d ? { ...d, ...live, meeting } : d));
  }, [id]);

  const stage = data?.meeting.stage;
  const active = !!data && stage !== "done" && stage !== "failed";

  // Polls the rows the board writes
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => refresh().catch(() => undefined), 3000);
    return () => clearInterval(t);
  }, [active, refresh]);

  // Drives the meeting: one server step, then wait as long as the server says
  useEffect(() => {
    if (!active) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let running = false;
    const tick = async () => {
      if (stopped || running) return;
      running = true;
      clearTimeout(timer);
      let wait = 3000;
      try {
        const r = await stepMeeting(id);
        wait = r.status === "done" || r.status === "failed" ? -1 : r.nextInMs;
        await refresh().catch(() => undefined);
      } catch {
        wait = 4000;
      }
      running = false;
      if (!stopped && wait >= 0)
        timer = setTimeout(tick, Math.min(Math.max(wait, 250), MAX_GAP_MS));
    };
    nudge.current = () => void tick();
    tick();
    return () => {
      stopped = true;
      clearTimeout(timer);
      nudge.current = () => undefined;
    };
  }, [active, id, refresh]);

  // A founder message or control change should reach the board at once
  const poke = useCallback(() => nudge.current(), []);

  return { data, error, setData, refresh, poke };
}
