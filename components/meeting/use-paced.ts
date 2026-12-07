"use client";

import { useEffect, useState } from "react";
import type { Message } from "@/lib/meetings/api";

// Typing time grows with message length, and shrinks when a backlog builds up
const delayFor = (m: Message, fast: boolean) => {
  if (!m.seatId || m.kind === "chair") return 600;
  const ms = Math.min(4500, Math.max(1400, (m.content?.length ?? 0) * 16));
  return fast ? ms / 3 : ms;
};

// Reveals new board messages one at a time, like a person typing and sending
export function usePaced(messages: Message[]) {
  const [shown, setShown] = useState(
    () => new Set(messages.map((m) => m.id)),
  );
  const pending = messages.filter(
    (m) => m.authorType !== "founder" && !shown.has(m.id),
  );
  const head = pending[0];
  const fast = pending.length > 6;
  const headId = head?.id;
  const ms = head ? delayFor(head, fast) : 0;

  useEffect(() => {
    if (!headId) return;
    const t = setTimeout(() => setShown((s) => new Set(s).add(headId)), ms);
    return () => clearTimeout(t);
  }, [headId, ms]);

  return {
    visible: messages.filter(
      (m) => m.authorType === "founder" || shown.has(m.id),
    ),
    typing: head?.seatId && head.kind !== "chair" ? head.seatId : null,
    busy: pending.length > 0,
  };
}
