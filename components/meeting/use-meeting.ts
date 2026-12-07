"use client";

import { useCallback, useEffect, useState } from "react";
import { client } from "@/lib/amplify/data";
import {
  byTime,
  loadLive,
  loadMeeting,
  type MeetingData,
} from "@/lib/meetings/api";

const upsert = <T extends { id: string }>(list: T[], item: T) => {
  const i = list.findIndex((x) => x.id === item.id);
  if (i < 0) return [...list, item];
  const next = [...list];
  next[i] = item;
  return next;
};

// Meeting data kept live with subscriptions, plus polling as a fallback
export function useMeeting(id: string) {
  const [data, setData] = useState<MeetingData | null | undefined>(undefined);
  const [error, setError] = useState(false);

  useEffect(() => {
    let live = true;
    loadMeeting(id)
      .then((d) => live && setData(d))
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, [id]);

  useEffect(() => {
    const ignore = { error: () => undefined };
    const subs = [
      client.models.DebateMessage.onCreate({
        filter: { meetingId: { eq: id } },
      }).subscribe({
        ...ignore,
        next: (m) =>
          setData((d) =>
            d ? { ...d, messages: upsert(d.messages, m).sort(byTime) } : d,
          ),
      }),
      client.models.Meeting.onUpdate({ filter: { id: { eq: id } } }).subscribe({
        ...ignore,
        next: (m) => setData((d) => (d ? { ...d, meeting: m } : d)),
      }),
      client.models.SeatReview.onCreate({
        filter: { meetingId: { eq: id } },
      }).subscribe({
        ...ignore,
        next: (r) =>
          setData((d) => (d ? { ...d, reviews: upsert(d.reviews, r) } : d)),
      }),
      client.models.SeatReview.onUpdate({
        filter: { meetingId: { eq: id } },
      }).subscribe({
        ...ignore,
        next: (r) =>
          setData((d) => (d ? { ...d, reviews: upsert(d.reviews, r) } : d)),
      }),
      client.models.Vote.onCreate({
        filter: { meetingId: { eq: id } },
      }).subscribe({
        ...ignore,
        next: (v) =>
          setData((d) => (d ? { ...d, votes: upsert(d.votes, v) } : d)),
      }),
      client.models.BoardReport.onCreate({
        filter: { meetingId: { eq: id } },
      }).subscribe({
        ...ignore,
        next: (r) => setData((d) => (d ? { ...d, report: r } : d)),
      }),
    ];
    return () => subs.forEach((s) => s.unsubscribe());
  }, [id]);

  const refresh = useCallback(async () => {
    const live = await loadLive(id);
    const meeting = live.meeting;
    if (meeting) setData((d) => (d ? { ...d, ...live, meeting } : d));
  }, [id]);

  const stage = data?.meeting.stage;
  const active = !!data && stage !== "done" && stage !== "failed";
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => refresh().catch(() => undefined), 4000);
    return () => clearInterval(t);
  }, [active, refresh]);

  return { data, error, setData, refresh };
}
