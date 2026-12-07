"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { ArrowUp, FileText, RotateCcw, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { seatById, seats, type SeatId } from "@/lib/seats";
import { useHydrated } from "@/lib/use-hydrated";
import { Mentions } from "./panel-kit";
import { SeatTile } from "./ui";

type Item =
  | { kind: "seat"; seat: SeatId; text: string; chip?: string }
  | { kind: "founder"; text: string; file?: string }
  | { kind: "vote" };

// Sample meeting on the Afterword pitch; the founder answers the CFO
const thread: Item[] = [
  {
    kind: "founder",
    text: "AI meeting notes for agencies. £12 a seat a month, unlimited calls.",
    file: "Afterword pitch v1.pdf",
  },
  {
    kind: "seat",
    seat: "ceo",
    text: "Clear pain, crowded market. Why switch from the notes your video tool already writes?",
  },
  {
    kind: "seat",
    seat: "cfo",
    text: "Each call hour costs about £0.40. Past 30 hours a month, a seat loses money.",
  },
  {
    kind: "founder",
    text: "@CFO We cap it at 20 hours a seat. Agencies bill by the hour, so our notes double as timesheets.",
  },
  {
    kind: "seat",
    seat: "cfo",
    text: "That changes the maths. Thin, but it's there.",
    chip: "Financials 31 → 44",
  },
  {
    kind: "seat",
    seat: "legal",
    text: "You record people who never signed up. Where's the consent flow?",
  },
  { kind: "vote" },
];
// The pitch is on screen before the meeting starts
const FIRST = 1;

const tally = [
  { vote: "Go", count: 2, className: "bg-tint-mint text-vote-go" },
  { vote: "Revise", count: 4, className: "bg-tint-butter text-vote-revise" },
  { vote: "Kill", count: 1, className: "bg-tint-blush text-vote-kill" },
];

function Bubble({ item }: Readonly<{ item: Item }>) {
  if (item.kind === "founder")
    return (
      <div className="ml-auto flex max-w-[82%] flex-col items-end gap-1">
        {item.file && (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 text-[12px] text-ink-soft">
            <FileText className="size-3.5" aria-hidden />
            {item.file}
          </span>
        )}
        <p className="rounded-[16px] rounded-br-[6px] bg-ink px-3.5 py-2 text-[14px] leading-snug text-paper [&_span.font-medium]:!text-paper">
          <Mentions text={item.text} />
        </p>
      </div>
    );
  if (item.kind === "vote")
    return (
      <div className="w-full max-w-[440px] rounded-[16px] bg-ink p-4 text-paper">
        <div className="flex items-center gap-2">
          <p className="text-[14px] font-medium">The chair&apos;s verdict</p>
          <span className="rounded-md bg-tint-butter px-1.5 py-0.5 text-[12px] font-medium text-vote-revise">
            Revise
          </span>
        </div>
        <p className="mt-2 flex gap-1.5">
          {tally.map((t) => (
            <span
              key={t.vote}
              className="tabular rounded-md bg-paper/10 px-2 py-0.5 text-[12px] text-paper"
            >
              {t.count} {t.vote}
            </span>
          ))}
        </p>
        <p className="mt-3 text-[14px] leading-snug text-paper/85">
          Cap hours, add a consent flow, then bring it back.
        </p>
      </div>
    );
  const s = seatById[item.seat];
  return (
    <div className="flex max-w-[92%] items-start gap-3">
      <SeatTile seat={item.seat} size="sm" className="mt-0.5" />
      <div>
        <p className="text-[13px] font-medium text-ink">{s.name}</p>
        <p className="text-[14px] leading-snug text-ink">{item.text}</p>
        {item.chip && (
          <span className="tabular mt-1.5 inline-flex items-center gap-1 rounded-md bg-tint-mint px-1.5 py-0.5 text-[12px] text-vote-go">
            <TrendingUp className="size-3.5" aria-hidden />
            {item.chip}
          </span>
        )}
      </div>
    </div>
  );
}

// Each seat's final vote, shown in the roster once the meeting ends
const votes: Record<SeatId, "Go" | "Revise" | "Kill"> = {
  ceo: "Revise",
  cto: "Revise",
  cfo: "Kill",
  cmo: "Revise",
  legal: "Revise",
  customer: "Go",
  investor: "Go",
};
const voteClass = {
  Go: "bg-tint-mint text-vote-go",
  Revise: "bg-tint-butter text-vote-revise",
  Kill: "bg-tint-blush text-vote-kill",
};

// Financials moves once the founder answers the CFO
const CFO_REPLY = 4;
const scores = [
  { label: "Problem", value: 68 },
  { label: "Market", value: 57 },
  { label: "Financials", value: 44, before: 31 },
  { label: "Build", value: 52 },
  { label: "Legal", value: 44 },
  { label: "Team", value: 59 },
];

const recommendations = [
  {
    text: "Cap plans at 20 call hours",
    impact: "High impact",
    effort: "Low effort",
  },
  {
    text: "Add a consent flow",
    impact: "High impact",
    effort: "Medium effort",
  },
  {
    text: "Measure action-item accuracy",
    impact: "Medium impact",
    effort: "Low effort",
  },
];

export function BoardPreview() {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(FIRST);
  const [typing, setTyping] = useState(false);
  const [playing, setPlaying] = useState(false);
  // Reduced motion shows the finished meeting
  const still = useHydrated() && reduce;
  const shown = still ? thread.length : step;
  const done = shown >= thread.length;
  const next = done ? null : thread[shown];
  const typingSeat =
    playing && typing && next?.kind === "seat" ? next.seat : null;

  // Play once when the chat first comes into view
  useEffect(() => {
    if (reduce) return;
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setPlaying(true);
        io.disconnect();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduce]);

  // Seats type before they post; the founder and the vote post directly
  useEffect(() => {
    if (!playing || !next) return;
    const t =
      next.kind === "seat" && !typing
        ? window.setTimeout(() => setTyping(true), 500)
        : window.setTimeout(
            () => {
              setTyping(false);
              setStep((s) => s + 1);
            },
            typing ? 1200 : 1000,
          );
    return () => window.clearTimeout(t);
  }, [playing, next, typing]);

  const answered = shown > CFO_REPLY;
  const scoreOf = (x: (typeof scores)[number]) =>
    answered ? x.value : (x.before ?? x.value);
  const overall = Math.round(
    scores.reduce((a, x) => a + scoreOf(x), 0) / scores.length,
  );

  const replay = () => {
    setTyping(false);
    setStep(FIRST);
    setPlaying(true);
  };

  return (
    <div
      ref={root}
      className="world-app overflow-hidden rounded-[20px] border border-border bg-card shadow-[0_1px_2px_rgb(23_23_23/0.04),0_24px_48px_-24px_rgb(23_23_23/0.22)]"
    >
      {/* Meeting header */}
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-medium text-ink">
            Board meeting, Afterword v1
          </p>
          <p className="truncate text-[12px] text-ink-soft">
            {typingSeat
              ? `${seatById[typingSeat].name} is typing`
              : done
                ? "Meeting ended · motion recorded"
                : "7 seats and you"}
          </p>
        </div>
        <button
          type="button"
          onClick={replay}
          disabled={playing && !done}
          aria-label="Replay the meeting"
          className="grid size-8 place-items-center rounded-lg text-ink-soft transition-colors hover:bg-paper hover:text-ink disabled:opacity-30"
        >
          <RotateCcw className="size-4" aria-hidden />
        </button>
      </div>

      <div className="grid lg:grid-cols-[210px_1fr] xl:grid-cols-[230px_1fr_280px]">
        {/* Board roster */}
        <aside className="hidden border-r border-border p-3 lg:block">
          <p className="px-2 pt-1 pb-2 text-[12px] font-medium text-ink-soft">
            The board
          </p>
          <ul className="space-y-0.5">
            {seats.map((s) => {
              const isTyping = typingSeat === s.id;
              return (
                <li
                  key={s.id}
                  className={cn(
                    "flex h-11 items-center gap-2.5 rounded-lg px-2 transition-colors duration-300",
                    isTyping && "bg-paper",
                  )}
                >
                  <SeatTile seat={s.id} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] text-ink">
                      {s.name}
                    </span>
                    <span className="block truncate text-[12px] text-ink-faint">
                      {isTyping ? "typing" : s.role}
                    </span>
                  </span>
                  {done && (
                    <span
                      className={cn(
                        "rounded-md px-1.5 py-0.5 text-[12px] font-medium",
                        voteClass[votes[s.id]],
                      )}
                    >
                      {votes[s.id]}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Thread and composer */}
        <div className="flex min-w-0 flex-col">
          <div
            aria-live="polite"
            className="flex h-[420px] flex-col justify-end gap-3 overflow-hidden bg-card [mask-image:linear-gradient(to_bottom,transparent,#000_48px)] px-4 py-4 sm:px-6"
          >
            {thread.slice(0, shown).map((item, i) => (
              <div
                key={i}
                className={
                  reduce || !playing || i < FIRST
                    ? undefined
                    : "animate-[pop-in_.35s_cubic-bezier(.2,.8,.2,1)_both]"
                }
              >
                <Bubble item={item} />
              </div>
            ))}
            {typingSeat && (
              <div className="flex items-center gap-3">
                <SeatTile seat={typingSeat} size="sm" />
                <span className="flex h-6 items-center gap-1">
                  {[0, 1, 2].map((d) => (
                    <span
                      key={d}
                      className="h-1.5 w-3 rounded-full bg-ink-faint/50 motion-safe:animate-pulse"
                      style={{ animationDelay: `${d * 150}ms` }}
                    />
                  ))}
                </span>
              </div>
            )}
          </div>
          <div className="border-t border-border p-3">
            <Link
              href="#demo"
              className="group flex h-12 items-center gap-3 rounded-[12px] border border-input bg-card pr-2 pl-4 text-[14px] text-ink-faint transition-colors hover:border-ink/40"
            >
              <span className="flex-1 truncate">Pitch your own idea</span>
              <span className="grid size-8 place-items-center rounded-[8px] bg-ink text-paper">
                <ArrowUp className="size-4" aria-hidden />
              </span>
            </Link>
          </div>
        </div>

        {/* Score and recommendations */}
        <aside className="hidden flex-col border-l border-border p-4 xl:flex">
          <p className="text-[12px] font-medium text-ink-soft">Score</p>
          <p className="mt-1.5 flex items-baseline gap-2">
            <span className="tabular text-[44px] leading-none font-medium text-ink">
              {overall}
            </span>
            <span className="text-[12px] text-ink-soft">of 100</span>
          </p>
          <ul className="mt-3 space-y-2">
            {scores.map((x) => {
              const v = scoreOf(x);
              const moved = answered && x.before !== undefined;
              return (
                <li key={x.label} className="text-[12px]">
                  <span className="flex justify-between">
                    <span className="text-ink-soft">{x.label}</span>
                    <span
                      className={cn(
                        "tabular",
                        moved ? "font-medium text-vote-go" : "text-ink",
                      )}
                    >
                      {v}
                    </span>
                  </span>
                  <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-paper-deep">
                    <span
                      className={cn(
                        "block h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(.2,.8,.2,1)]",
                        moved ? "bg-vote-go" : "bg-ink/80",
                      )}
                      style={{ width: `${v}%` }}
                    />
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="mt-auto border-t border-border pt-3">
            <p className="text-[12px] font-medium text-ink-soft">
              Recommendations
            </p>
            {done ? (
              <ol className="mt-2 space-y-2">
                {recommendations.map((r, i) => (
                  <li
                    key={r.text}
                    className="flex gap-2 motion-safe:animate-[pop-in_.35s_cubic-bezier(.2,.8,.2,1)_both]"
                    style={{ animationDelay: `${150 + i * 120}ms` }}
                  >
                    <span className="tabular w-3 shrink-0 text-[12px] text-ink-faint">
                      {i + 1}
                    </span>
                    <span>
                      <span className="block text-[13px] leading-snug text-ink">
                        {r.text}
                      </span>
                      <span className="block text-[12px] text-ink-faint">
                        {r.impact} · {r.effort}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-2 text-[12px] leading-snug text-ink-faint">
                Ready when the board votes.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
