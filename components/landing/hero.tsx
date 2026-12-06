"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FileText, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { seatById, seats, type SeatId } from "@/lib/seats";
import { useHydrated } from "@/lib/use-hydrated";
import { VoteTiles } from "./panel-kit";
import { btn, SeatTile } from "./ui";

const TURN_MS = 2600;
const VERDICT_MS = 4200;

// One line per seat, in speaking order, with the overall score after it
const script: { seat: SeatId; line: string; score: number }[] = [
  {
    seat: "ceo",
    line: "Clear pain, clear buyer. Is campus the business, or the first step?",
    score: 54,
  },
  { seat: "cto", line: "Buildable, but in four months, not two.", score: 52 },
  {
    seat: "cfo",
    line: "Each pickup costs about £3.10. Two bags a week and you lose money.",
    score: 47,
  },
  {
    seat: "cmo",
    line: "Start with first-years in catered halls. That's your niche.",
    score: 51,
  },
  {
    seat: "legal",
    line: "You hold room numbers and payments. Where's the privacy plan?",
    score: 49,
  },
  {
    seat: "customer",
    line: "I'd pay £12 if it's back in 24 hours.",
    score: 55,
  },
  {
    seat: "investor",
    line: "Free depot space is a real edge. Show me the margin.",
    score: 58,
  },
];

// Seats evenly spaced round the table, first seat at the top
const place = seats.map((_, i) => {
  const a = ((-90 + (i * 360) / seats.length) * Math.PI) / 180;
  return { x: 50 + Math.cos(a) * 41, y: 50 + Math.sin(a) * 41 };
});
const order = seats.map((s) => s.id);

export function Hero() {
  const reduce = useReducedMotion();
  const hydrated = useHydrated();
  const stage = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);

  // Static finished meeting for reduced motion
  const still = reduce && hydrated;
  const turn = still ? script.length : step;
  const verdict = turn >= script.length;
  const current = verdict ? null : script[turn];
  const score =
    turn === 0 ? 54 : script[Math.min(turn, script.length) - 1].score;
  const running = !still && !paused && inView;

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(
      () => setStep((s) => (s + 1) % (script.length + 1)),
      verdict ? VERDICT_MS : TURN_MS,
    );
    return () => window.clearTimeout(t);
  }, [running, step, verdict]);

  const speaker = current ? order.indexOf(current.seat) : -1;

  return (
    <section
      aria-labelledby="hero-title"
      className="relative mx-auto grid w-full max-w-[1240px] items-center gap-12 px-5 pt-12 pb-16 sm:pt-16 lg:grid-cols-[1fr_1.05fr] lg:gap-10 lg:pt-20 lg:pb-24"
    >
      {/* Copy */}
      <div className="max-w-[560px]">
        <Link
          href="#demo"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-white py-1 pr-3 pl-1 text-[13px] text-ink transition-colors hover:border-ink/25"
        >
          <span className="rounded-full bg-ink px-2 py-0.5 font-mono text-[10px] text-paper uppercase">
            Beta
          </span>
          Free while we build. Try the live demo
          <span aria-hidden>→</span>
        </Link>
        <h1
          id="hero-title"
          className="mt-6 text-[48px] leading-[0.98] tracking-[-0.055em] text-ink sm:text-[72px]"
        >
          Every founder deserves a{" "}
          <span className="relative whitespace-nowrap">
            board
            <svg
              aria-hidden
              viewBox="0 0 200 14"
              preserveAspectRatio="none"
              className="absolute -bottom-1 left-0 h-3 w-full text-signal"
            >
              <path
                d="M2 9 C 50 3, 110 3, 198 8"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="1"
                style={
                  reduce
                    ? undefined
                    : {
                        animation:
                          "draw-line 900ms 400ms cubic-bezier(.65,0,.35,1) both",
                      }
                }
              />
            </svg>
          </span>
          .
        </h1>
        <p className="mt-6 max-w-[480px] text-[18px] leading-[1.45] text-ink-soft">
          Pitch your idea to seven AI board members. They review it, argue about
          it, vote, and remember what you promised next time.
        </p>
        <div className="mt-8 flex flex-wrap gap-2">
          <Link href="/signup" className={cn(btn.dark, "h-12 px-5")}>
            Hold a board meeting
          </Link>
          <Link href="#demo" className={cn(btn.soft, "h-12 px-5")}>
            Watch a sample meeting
          </Link>
        </div>
        <div className="mt-6 flex items-center gap-3">
          <span className="flex gap-0.5">
            {seats.map((s) => (
              <SeatTile key={s.id} seat={s.id} size="sm" />
            ))}
          </span>
          <p className="text-[13px] leading-tight text-ink-soft">
            CEO, CTO, CFO, CMO, Legal,
            <br />
            Customer and Investor
          </p>
        </div>
      </div>

      {/* Boardroom */}
      <div
        ref={stage}
        className="grain relative mx-auto aspect-square w-full max-w-[600px] overflow-hidden rounded-[28px]"
        style={{
          background:
            "linear-gradient(140deg, #ffe0c9 0%, #f3d6ec 40%, #dcd6ff 70%, #d3e7ff 100%)",
        }}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
      >
        <div
          aria-hidden
          className="motion-loop absolute -top-24 -right-16 size-[380px] rounded-full bg-white/45 blur-3xl"
          style={{ animation: "drift-a 6000ms ease-in-out infinite" }}
        />

        {/* Table */}
        <div
          aria-hidden
          className="absolute top-1/2 left-1/2 size-[64%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/35 ring-1 ring-white/70"
        />
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          className="absolute inset-0 size-full"
        >
          <circle
            cx="50"
            cy="50"
            r="41"
            fill="none"
            stroke="white"
            strokeOpacity=".8"
            strokeWidth=".3"
            strokeDasharray=".6 1.4"
          />
          {speaker >= 0 && (
            <line
              key={speaker}
              x1={place[speaker].x}
              y1={place[speaker].y}
              x2="50"
              y2="50"
              stroke="var(--foreground)"
              strokeOpacity=".35"
              strokeWidth=".35"
              pathLength={1}
              strokeDasharray="1"
              style={
                reduce
                  ? undefined
                  : {
                      animation:
                        "draw-line 500ms cubic-bezier(.2,.8,.2,1) both",
                    }
              }
            />
          )}
        </svg>

        {/* Seats */}
        {seats.map((s, i) => {
          const on = i === speaker;
          const spoke = verdict || order.indexOf(s.id) < turn;
          return (
            <div
              key={s.id}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${place[i].x}%`, top: `${place[i].y}%` }}
            >
              <div
                className={cn(
                  "relative flex flex-col items-center gap-1 transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]",
                  on ? "scale-[1.18]" : "scale-100",
                )}
              >
                {on && (
                  <span
                    aria-hidden
                    className="motion-loop absolute top-0 size-9 animate-ping rounded-[10px] bg-white/70 sm:size-12 sm:rounded-[14px]"
                  />
                )}
                <SeatTile
                  seat={s.id}
                  size="lg"
                  className={cn(
                    "relative size-9 rounded-[10px] text-[11px] shadow-[0_6px_16px_rgb(18_18_18/0.18)] transition-[opacity,filter] duration-300 sm:size-12 sm:rounded-[14px] sm:text-sm",
                    !on && !spoke && "opacity-55 saturate-50",
                  )}
                />
                <span className="rounded-md bg-white/80 px-1.5 py-0.5 text-[10px] leading-none text-ink backdrop-blur sm:text-[11px]">
                  {s.name}
                </span>
              </div>
            </div>
          );
        })}

        {/* Proposal on the table */}
        <div className="absolute top-1/2 left-1/2 w-[50%] -translate-x-1/2 -translate-y-1/2">
          <div className="rounded-2xl border border-white/70 bg-white p-3 shadow-card sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-1.5 text-[11px] text-ink-soft sm:text-[12px]">
                <FileText className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate">Loop pitch v1</span>
              </span>
              <span className="rounded bg-paper px-1.5 py-0.5 font-mono text-[9px] text-ink-soft uppercase">
                Sample
              </span>
            </div>

            <div className="mt-2 flex items-end justify-between">
              <span className="text-[11px] text-ink-soft sm:text-[12px]">
                Overall
              </span>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={score}
                  initial={reduce ? false : { y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -10, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
                  className="tabular font-heading text-[30px] leading-none tracking-[-0.04em] text-ink sm:text-[40px]"
                >
                  {score}
                </motion.span>
              </AnimatePresence>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-paper">
              <div
                className="h-full rounded-full bg-signal transition-[width] duration-500 ease-out"
                style={{ width: `${score}%` }}
              />
            </div>

            <div
              className="relative mt-3 min-h-[84px] border-t border-border pt-3 sm:min-h-[96px]"
              aria-live="polite"
            >
              <AnimatePresence mode="wait" initial={false}>
                {current ? (
                  <motion.div
                    key={current.seat}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                  >
                    <p
                      className={cn(
                        "text-[11px] font-medium sm:text-[12px]",
                        seatById[current.seat].textClass,
                      )}
                    >
                      {seatById[current.seat].name}
                    </p>
                    <p className="mt-0.5 text-[12px] leading-snug text-ink sm:text-[14px]">
                      {current.line}
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="verdict"
                    initial={reduce ? false : { opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <p className="text-[11px] text-ink-soft sm:text-[12px]">
                      Motion recorded: Revise
                    </p>
                    <div className="mt-1.5 [&_div]:py-1.5 [&_p:first-child]:text-[18px] sm:[&_p:first-child]:text-[22px] [&_p:last-child]:mt-0 [&_p:last-child]:text-[10px]">
                      <VoteTiles go={2} revise={3} kill={0} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Turn progress and pause */}
        <div className="absolute inset-x-4 bottom-4 flex items-center justify-between">
          <span className="flex gap-1" aria-hidden>
            {script.map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-1 rounded-full transition-[width,background-color] duration-300",
                  i < turn || verdict
                    ? "w-3 bg-ink/60"
                    : i === turn
                      ? "w-6 bg-ink"
                      : "w-3 bg-white/70",
                )}
              />
            ))}
          </span>
          {!still && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Play the meeting" : "Pause the meeting"}
              className="grid size-8 place-items-center rounded-full bg-white/80 text-ink backdrop-blur hover:bg-white"
            >
              {paused ? (
                <Play className="size-3.5" />
              ) : (
                <Pause className="size-3.5" />
              )}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
