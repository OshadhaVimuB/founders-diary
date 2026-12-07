"use client";

import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  acceptRecommendation,
  rateFinding,
  type Rating,
} from "@/lib/diary/api";
import type { Entry } from "@/lib/entries/api";
import type { Finding } from "@/lib/meetings/report";

const ratings: { id: Rating; label: string }[] = [
  { id: "useful", label: "Useful" },
  { id: "wrong", label: "Wrong" },
  { id: "known", label: "Already knew" },
];

// Useful, Wrong or Already knew; Wrong teaches the seat for next time
export function RateFinding({
  finding,
  entry,
}: Readonly<{ finding: Finding; entry: Entry | null }>) {
  const [value, setValue] = useState<Rating | null>(
    (finding.rating as Rating | null) ?? null,
  );
  const [failed, setFailed] = useState(false);
  if (!entry) return null;

  const pick = async (r: Rating) => {
    const next = value === r ? null : r;
    const prev = value;
    setValue(next);
    setFailed(false);
    try {
      await rateFinding(finding, entry, next);
    } catch {
      setValue(prev);
      setFailed(true);
    }
  };

  return (
    <span
      role="group"
      aria-label="Rate this finding"
      className="mt-2 flex flex-wrap items-center gap-1 print:hidden"
    >
      {ratings.map((r) => (
        <button
          key={r.id}
          type="button"
          aria-pressed={value === r.id}
          onClick={() => pick(r.id)}
          className={cn(
            "rounded-md px-2 py-0.5 text-[12px] transition-colors",
            value === r.id
              ? r.id === "wrong"
                ? "bg-tint-blush text-vote-kill"
                : "bg-ink text-paper"
              : "text-ink-faint hover:bg-paper-deep hover:text-ink",
          )}
        >
          {r.label}
        </button>
      ))}
      {value === "wrong" && (
        <span className="text-[12px] text-ink-soft">
          The seat will remember this.
        </span>
      )}
      {failed && (
        <span role="alert" className="text-[12px] text-destructive">
          Could not save.
        </span>
      )}
    </span>
  );
}

// Turns a recommendation into a commitment tracked in the diary
export function AcceptRecommendation({
  entry,
  recommendationId,
  text,
  accepted,
}: Readonly<{
  entry: Entry | null;
  recommendationId: string;
  text: string;
  accepted: boolean;
}>) {
  const [done, setDone] = useState(accepted);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  if (!entry) return null;
  if (done)
    return (
      <span className="inline-flex items-center gap-1 text-[12px] text-vote-go">
        <Check className="size-3.5" aria-hidden />
        Committed
      </span>
    );
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        setFailed(false);
        try {
          await acceptRecommendation(entry.id, recommendationId, text);
          setDone(true);
        } catch {
          setFailed(true);
        }
        setBusy(false);
      }}
      className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[12px] text-ink-soft ring-1 ring-border hover:text-ink disabled:opacity-50"
    >
      <Plus className="size-3.5" aria-hidden />
      {failed ? "Try again" : "Commit to this"}
    </button>
  );
}
