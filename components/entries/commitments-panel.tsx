"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Panel } from "@/components/app/page";
import {
  dropCommitment,
  loadCommitments,
  setCommitmentStatus,
  type Commitment,
} from "@/lib/diary/api";

// Recommendations the founder accepted, with keep and drop actions
export function CommitmentsPanel({ entryId }: Readonly<{ entryId: string }>) {
  const [items, setItems] = useState<Commitment[] | null>(null);
  useEffect(() => {
    let live = true;
    loadCommitments(entryId)
      .then((c) => live && setItems(c))
      .catch(() => live && setItems([]));
    return () => {
      live = false;
    };
  }, [entryId]);

  if (!items?.length) return null;
  const set = async (c: Commitment, status: "open" | "kept") => {
    setItems((all) =>
      (all ?? []).map((x) => (x.id === c.id ? { ...x, status } : x)),
    );
    await setCommitmentStatus(c.id, status).catch(() => undefined);
  };
  const drop = async (c: Commitment) => {
    setItems((all) => (all ?? []).filter((x) => x.id !== c.id));
    await dropCommitment(c.id).catch(() => undefined);
  };

  return (
    <Panel title="Commitments">
      <ul className="grid gap-3">
        {items.map((c) => (
          <li key={c.id} className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={c.status === "kept"}
              onChange={(e) => set(c, e.target.checked ? "kept" : "open")}
              aria-label={`Mark done: ${c.text}`}
              className="mt-1 size-4 accent-[var(--signal)]"
            />
            <p
              className={cn(
                "min-w-0 flex-1 text-[14px] leading-snug",
                c.status === "kept" ? "text-ink-faint line-through" : "text-ink",
              )}
            >
              {c.text}
            </p>
            <button
              type="button"
              onClick={() => drop(c)}
              className="shrink-0 rounded-md text-[12px] text-ink-faint underline underline-offset-2 hover:text-ink"
            >
              Drop
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
