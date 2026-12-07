"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, ChevronRight, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { btn } from "@/components/landing/ui";
import { categoryLabel, entryStatus } from "@/lib/entries/categories";
import { listEntries, type Entry } from "@/lib/entries/api";

const date = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
      })
    : "";

export function useEntries() {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let live = true;
    listEntries()
      .then((e) => live && setEntries(e))
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, []);
  return { entries, error };
}

// Entry rows shared by the dashboard and the entries page
export function EntryList({
  entries,
  limit,
}: Readonly<{ entries: Entry[]; limit?: number }>) {
  if (!entries.length)
    return (
      <div className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-input px-5 py-8 sm:flex-row sm:items-center">
        <BookOpen className="size-5 shrink-0 text-ink-soft" aria-hidden />
        <p className="max-w-[460px] flex-1 text-[14px] leading-relaxed text-ink-soft">
          No entries yet. Bring a proposal, pitch or plan and the board checks
          it for gaps before the meeting.
        </p>
        <Link href="/entries/new" className={cn(btn.dark, "h-10 shrink-0")}>
          <Plus className="size-4" aria-hidden />
          New entry
        </Link>
      </div>
    );
  return (
    <ul className="divide-y divide-border">
      {entries.slice(0, limit).map((e) => {
        const s = entryStatus[e.status ?? "draft"] ?? entryStatus.draft;
        return (
          <li key={e.id}>
            <Link
              href={`/entries/${e.id}`}
              className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-paper"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] text-ink">
                  {e.title}
                </span>
                <span className="block text-[13px] text-ink-soft">
                  {categoryLabel(e.category)} · {date(e.updatedAt)}
                </span>
              </span>
              <span
                className={cn(
                  "shrink-0 rounded-md px-1.5 py-0.5 text-[12px]",
                  s.className,
                )}
              >
                {s.label}
              </span>
              <ChevronRight
                className="size-4 shrink-0 text-ink-faint"
                aria-hidden
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
