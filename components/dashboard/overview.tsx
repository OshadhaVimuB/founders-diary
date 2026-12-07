"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { btn } from "@/components/landing/ui";
import { Panel } from "@/components/app/page";
import type { Summary } from "@/lib/diary/summary";
import { useCountUp } from "./motion";

export function Skeleton({ className }: Readonly<{ className?: string }>) {
  return (
    <div
      aria-hidden
      className={cn(
        "rounded-[16px] bg-card motion-safe:animate-pulse",
        className,
      )}
    />
  );
}

// What needs the founder now, most urgent first
export function NextUp({
  items,
  title = "Next up",
}: Readonly<{ items: Summary["nextUp"]; title?: string }>) {
  if (!items.length)
    return (
      <Panel title="Next up">
        <p className="flex items-center gap-2 text-[14px] text-ink-soft">
          <Check className="size-4 text-vote-go" aria-hidden />
          Nothing is waiting on you.
        </p>
      </Panel>
    );
  return (
    <Panel title={title}>
      <ul className="divide-y divide-border">
        {items.map((n, i) => (
          <li
            key={n.id}
            className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 first:pt-0 last:pb-0"
          >
            <div className="min-w-0 flex-1 basis-56">
              <p className="truncate text-[15px] text-ink">{n.title}</p>
              <p className="text-[13px] text-ink-soft">{n.reason}</p>
            </div>
            <Link
              href={n.href}
              className={cn(i === 0 ? btn.dark : btn.soft, "h-10 px-4")}
            >
              {n.cta}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Count({ to }: Readonly<{ to: number }>) {
  return <>{useCountUp(to)}</>;
}

function Tile({
  label,
  value,
  note,
  delay,
}: Readonly<{
  label: string;
  value: number | null;
  note?: React.ReactNode;
  delay: number;
}>) {
  return (
    <div
      style={{ "--d": `${delay}ms` } as React.CSSProperties}
      className="rise rounded-[16px] border border-border bg-card p-4 sm:p-5"
    >
      <p className="text-[13px] text-ink-soft">{label}</p>
      <p className="tabular mt-1 text-[28px] leading-9 font-semibold tracking-[-0.02em] text-ink">
        {value == null ? "-" : <Count to={value} />}
      </p>
      <p className="mt-0.5 min-h-5 text-[13px] text-ink-soft">{note}</p>
    </div>
  );
}

export function Stats({ s }: Readonly<{ s: Summary }>) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Tile
        label="Meetings held"
        value={s.held}
        delay={120}
        note={s.held ? "Reports ready" : "Hold your first"}
      />
      <Tile
        label="Average score"
        value={s.average}
        delay={200}
        note={s.average != null ? "Across your entries" : "After a meeting"}
      />
      <Tile label="Entries" value={s.entries} delay={280} note="In your diary" />
      <Tile
        label="Open commitments"
        value={s.open}
        delay={360}
        note={s.kept ? `${s.kept} kept` : "From board reports"}
      />
    </div>
  );
}
