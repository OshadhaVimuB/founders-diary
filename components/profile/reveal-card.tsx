"use client";

import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { seats } from "@/lib/seats";
import { SeatTile } from "@/components/landing/ui";
import type { Reveal } from "@/lib/profile/api";

const statLabels: [string, string][] = [
  ["vision", "Vision"],
  ["build", "Build"],
  ["money", "Money"],
  ["market", "Market"],
  ["hustle", "Hustle"],
  ["resilience", "Resilience"],
];

const lineInput =
  "h-10 w-full min-w-0 rounded-[10px] border border-transparent bg-paper px-3 text-[14px] text-ink outline-none transition-colors hover:border-input focus:border-ink focus:bg-white";

// Editable list of hypothesis lines with remove and add
export function EditableList({
  label,
  hint,
  items,
  onChange,
  addLabel,
}: Readonly<{
  label: string;
  hint?: string;
  items: string[];
  onChange: (items: string[]) => void;
  addLabel?: string;
}>) {
  return (
    <div>
      <p className="text-[14px] font-medium text-ink">{label}</p>
      {hint && <p className="mt-0.5 text-[13px] text-ink-soft">{hint}</p>}
      <ul className="mt-2 grid gap-1.5">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-1.5">
            <input
              aria-label={`${label} ${i + 1}`}
              value={item}
              maxLength={160}
              onChange={(e) =>
                onChange(items.map((x, j) => (j === i ? e.target.value : x)))
              }
              className={lineInput}
            />
            <button
              type="button"
              aria-label={`Remove ${label.toLowerCase()} ${i + 1}`}
              onClick={() => onChange(items.filter((_, j) => j !== i))}
              className="grid size-10 shrink-0 place-items-center rounded-[10px] text-ink-soft hover:bg-paper hover:text-ink"
            >
              <X className="size-4" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      {addLabel && items.length < 5 && (
        <button
          type="button"
          onClick={() => onChange([...items, ""])}
          className="mt-1.5 inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-[13px] text-ink-soft hover:bg-paper hover:text-ink"
        >
          <Plus className="size-3.5" aria-hidden />
          {addLabel}
        </button>
      )}
    </div>
  );
}

export function SeatPicker({
  value,
  onChange,
}: Readonly<{ value: string[]; onChange: (v: string[]) => void }>) {
  return (
    <div>
      <p className="text-[14px] font-medium text-ink">Recommended board</p>
      <p className="mt-0.5 text-[13px] text-ink-soft">
        Seats that join your meetings by default.
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {seats.map((s) => {
          const on = value.includes(s.id);
          return (
            <button
              key={s.id}
              type="button"
              role="checkbox"
              aria-checked={on}
              onClick={() =>
                onChange(
                  on ? value.filter((v) => v !== s.id) : [...value, s.id],
                )
              }
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-[10px] border pr-3 pl-1.5 text-[14px] transition-colors",
                on
                  ? "border-ink bg-white text-ink"
                  : "border-dashed border-input bg-white text-ink-faint hover:border-ink/40",
              )}
            >
              <SeatTile
                seat={s.id}
                size="sm"
                className={cn(!on && "opacity-40 saturate-0")}
              />
              {s.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function RevealCard({
  reveal,
  onChange,
  compact,
}: Readonly<{
  reveal: Reveal;
  onChange: (r: Reveal) => void;
  compact?: boolean;
}>) {
  const set = <K extends keyof Reveal>(k: K, v: Reveal[K]) =>
    onChange({ ...reveal, [k]: v });

  return (
    <div className="grid gap-7">
      <div className="grid gap-5 rounded-[18px] bg-ink p-5 text-paper sm:grid-cols-[1fr_200px] sm:p-6">
        <div>
          <p className="text-[13px] text-paper/60">Founder Card</p>
          <p className="mt-1 font-heading text-[34px] leading-none tracking-[-0.04em]">
            {reveal.archetypeTitle}
          </p>
          <input
            aria-label="Archetype"
            value={reveal.archetype}
            maxLength={140}
            onChange={(e) => set("archetype", e.target.value)}
            className="mt-3 h-9 w-full rounded-lg border border-transparent bg-transparent px-0 text-[14px] text-paper/85 outline-none hover:border-paper/20 focus:border-paper/40 focus:px-2"
          />
          <dl className="mt-4 grid gap-3 text-[13px]">
            <div>
              <dt className="text-paper/60">Signature move</dt>
              <dd>
                <input
                  aria-label="Signature move"
                  value={reveal.signatureMove}
                  maxLength={100}
                  onChange={(e) => set("signatureMove", e.target.value)}
                  className="h-8 w-full rounded-md bg-transparent text-[14px] text-paper outline-none focus:bg-paper/10 focus:px-2"
                />
              </dd>
            </div>
            <div>
              <dt className="text-paper/60">Kryptonite</dt>
              <dd>
                <input
                  aria-label="Kryptonite"
                  value={reveal.kryptonite}
                  maxLength={100}
                  onChange={(e) => set("kryptonite", e.target.value)}
                  className="h-8 w-full rounded-md bg-transparent text-[14px] text-paper outline-none focus:bg-paper/10 focus:px-2"
                />
              </dd>
            </div>
          </dl>
        </div>
        <ul className="grid content-start gap-2">
          {statLabels.map(([key, label]) => {
            const v = reveal.stats[key] ?? 50;
            return (
              <li key={key} className="text-[12px]">
                <span className="flex justify-between text-paper/70">
                  {label}
                  <span className="tabular text-paper">{v}</span>
                </span>
                <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-paper/15">
                  <span
                    className="block h-full rounded-full bg-signal"
                    style={{ width: `${v}%` }}
                  />
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {!compact && (
        <div>
          <label
            htmlFor="reveal-summary"
            className="text-[14px] font-medium text-ink"
          >
            What the board reads first
          </label>
          <textarea
            id="reveal-summary"
            rows={3}
            maxLength={500}
            value={reveal.summary}
            onChange={(e) => set("summary", e.target.value)}
            className="mt-2 w-full resize-y rounded-[10px] border border-input bg-white px-3.5 py-2.5 text-[15px] leading-snug text-ink outline-none focus:border-ink"
          />
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <EditableList
          label="Likely strengths"
          hint="Hypotheses the board will test."
          items={reveal.strengths}
          onChange={(v) => set("strengths", v)}
          addLabel={compact ? undefined : "Add a strength"}
        />
        <EditableList
          label="Possible blind spots"
          hint="Also hypotheses, never verdicts."
          items={reveal.blindSpots}
          onChange={(v) => set("blindSpots", v)}
          addLabel={compact ? undefined : "Add a blind spot"}
        />
      </div>

      <SeatPicker
        value={reveal.recommendedSeats}
        onChange={(v) => set("recommendedSeats", v)}
      />
    </div>
  );
}
