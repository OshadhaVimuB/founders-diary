"use client";

import { useCallback, useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { Message } from "@/lib/meetings/api";
import { thinkMs, wordDelay, wordsOf } from "@/lib/meetings/pace";

// Seat messages are typed word by word; moderator notes just appear
const isTyped = (m: Message) => !!m.seatId && m.kind !== "chair";

// Reveals new board messages one at a time, like a person typing them out
export function usePaced(messages: Message[]) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(() => new Set(messages.map((m) => m.id)));
  const [stream, setStream] = useState<{ id: string; words: number } | null>(
    null,
  );
  const pending = messages.filter(
    (m) => m.authorType !== "founder" && !shown.has(m.id),
  );
  const head = pending[0];
  const headId = head?.id;
  const text = head?.content ?? "";
  const typed = head ? isTyped(head) : false;

  const finish = useCallback(() => {
    if (!headId) return;
    setShown((s) => new Set(s).add(headId));
    setStream(null);
  }, [headId]);

  useEffect(() => {
    if (!headId) return;
    let timer: ReturnType<typeof setTimeout>;
    if (reduce || !typed) {
      timer = setTimeout(finish, typed ? 0 : 600);
      return () => clearTimeout(timer);
    }
    const words = wordsOf(text);
    let i = 0;
    const step = () => {
      i += 1;
      setStream({ id: headId, words: i });
      timer =
        i >= words.length
          ? setTimeout(finish, 200)
          : setTimeout(step, wordDelay(words[i - 1]));
    };
    timer = setTimeout(step, thinkMs(text));
    return () => clearTimeout(timer);
  }, [headId, text, typed, reduce, finish]);

  const streaming = stream && stream.id === headId ? stream : null;
  return {
    visible: messages.filter(
      (m) =>
        m.authorType === "founder" || shown.has(m.id) || m.id === streaming?.id,
    ),
    streaming,
    // Seat that is thinking before it starts typing
    typing: head && typed && !streaming ? head.seatId : null,
    busy: pending.length > 0,
    skip: finish,
  };
}
