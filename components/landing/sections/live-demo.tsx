"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowUp, Coffee, GraduationCap, Mic } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { cta } from "@/lib/site";
import { seats, type SeatId } from "@/lib/seats";
import { initialVisible, meetingScript } from "@/lib/demo/meeting-script";
import { cannedReplies } from "@/lib/demo/instant-demo";
import type { Author, ThreadItem } from "@/lib/demo/types";
import { useHydrated } from "@/lib/use-hydrated";
import { Divider, Msg, Typing, VoteTiles, Window, You } from "../panel-kit";
import { btn, SectionIntro, SeatTile } from "../ui";

const MAX_PITCHES = 2;
const MAX_CHARS = 600;

const starters = [
  {
    id: "notes",
    label: "AI meeting notes",
    icon: Mic,
    text: "AI meeting notes for agencies. Records calls and sends action items to your tracker. £12 a seat a month.",
  },
  {
    id: "cafe",
    label: "Café price rise",
    icon: Coffee,
    text: "Raise our café's coffee price from £3.20 to £3.60 and add a loyalty card.",
  },
  {
    id: "tutor",
    label: "AI tutoring",
    icon: GraduationCap,
    text: "An AI tutor app for GCSE maths, £9 a month, sold to parents.",
  },
];

function Item({ item }: { item: ThreadItem }) {
  if (item.kind === "divider") return <Divider label={item.label} />;
  if (item.kind === "vote")
    return (
      <div className="rounded-xl border border-border p-3">
        <p className="mb-3 text-[12px] text-ink-soft">
          Motion recorded · {item.time}
        </p>
        <VoteTiles go={item.go} revise={item.revise} kill={item.kill} />
        <p className="mt-3 text-[14px] leading-snug text-ink">{item.ruling}</p>
      </div>
    );
  if (item.author === "founder")
    return (
      <You
        text={item.text}
        meta={`You · ${item.time}${item.sample ? " · sample pitch" : ""}`}
      />
    );
  if (item.author === "chair")
    return <p className="text-[14px] text-ink">{item.text}</p>;
  return (
    <Msg
      seat={item.author}
      text={item.text}
      quote={item.quote?.text}
      meta={`${item.time}${item.sample ? " · sample figures" : ""}`}
      score={item.score}
    />
  );
}

function authorOf(item: ThreadItem): Author | null {
  return item.kind === "message" ? item.author : null;
}

const isSeat = (a: Author | null): a is SeatId =>
  a !== null && a !== "founder" && a !== "chair";

export function LiveDemo() {
  const reduce = useReducedMotion();
  const hydrated = useHydrated();
  const [visible, setVisible] = useState(initialVisible);
  const [extra, setExtra] = useState<ThreadItem[]>([]);
  const [typing, setTyping] = useState<Author | null>(null);
  const [text, setText] = useState("");
  const [pitches, setPitches] = useState(0);
  const [busy, setBusy] = useState(false);
  const timers = useRef<number[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const clear = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
  };

  // Play the rest of the scripted meeting once it scrolls into view
  useEffect(() => {
    const el = box.current;
    if (!el || reduce) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        let at = 600;
        for (let i = initialVisible; i < meetingScript.length; i++) {
          const who = authorOf(meetingScript[i]);
          if (isSeat(who)) {
            later(() => setTyping(who), at);
            at += 1000;
          }
          later(() => {
            setTyping(null);
            setVisible(i + 1);
          }, at);
          at += 800;
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clear();
    };
  }, [reduce]);

  useEffect(() => {
    log.current?.scrollTo({
      top: log.current.scrollHeight,
      behavior: reduce ? "auto" : "smooth",
    });
  }, [visible, extra, typing, reduce]);

  const send = () => {
    const pitch = text.trim();
    if (!pitch || busy || pitches >= MAX_PITCHES) return;
    clear();
    setVisible(meetingScript.length);
    setTyping(null);
    setBusy(true);
    setText("");
    const d = new Date();
    const t = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    setExtra((p) => [
      ...p,
      {
        kind: "divider",
        id: `d-${Date.now()}`,
        label: "Your pitch · sample replies",
      },
      {
        kind: "message",
        id: `you-${Date.now()}`,
        author: "founder",
        time: t,
        text: pitch,
      },
    ]);
    let at = reduce ? 0 : 400;
    cannedReplies(pitch, t).forEach((r) => {
      const who = authorOf(r);
      if (!reduce && isSeat(who)) {
        later(() => setTyping(who), at);
        at += 1100;
      }
      later(() => {
        setTyping(null);
        setExtra((p) => [...p, r]);
      }, at);
      at += reduce ? 0 : 400;
    });
    later(() => {
      setBusy(false);
      setPitches((n) => n + 1);
    }, at);
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const shown = reduce && hydrated ? meetingScript.length : visible;
  const items = [...meetingScript.slice(0, shown), ...extra];
  const mention = /@(\w*)$/.exec(text)?.[1];
  const suggestions =
    mention !== undefined
      ? seats
          .filter((s) => s.name.toLowerCase().startsWith(mention.toLowerCase()))
          .slice(0, 4)
      : [];
  const capped = pitches >= MAX_PITCHES;

  return (
    <section
      id="demo"
      aria-labelledby="demo-title"
      className="mx-auto w-full max-w-[1120px] px-5 py-16 sm:py-20"
    >
      <SectionIntro
        id="demo-title"
        eyebrow="Live demo"
        title="Pitch the board in one paragraph"
        text="Watch a scripted meeting on a sample pitch, then type your own idea. Seats reply with sample feedback. Type @ to ask one seat."
      />

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-paper-deep/70 p-1.5">
        <div className="flex flex-wrap items-center gap-1">
          <span className="px-2 text-[13px] text-ink-soft">Try:</span>
          {starters.map((s) => {
            const Icon = s.icon;
            const on = text === s.text;
            return (
              <button
                key={s.id}
                type="button"
                disabled={capped}
                aria-pressed={on}
                onClick={() => {
                  setText(s.text);
                  input.current?.focus();
                }}
                className={cn(
                  "flex h-10 items-center gap-2 rounded-[10px] px-3 text-[15px] transition-[background-color,box-shadow,color] duration-200 disabled:opacity-40",
                  on
                    ? "bg-white text-ink shadow-[0_1px_3px_rgb(18_18_18/0.1)]"
                    : "text-ink-soft hover:text-ink",
                )}
              >
                <Icon className="size-[18px]" />
                <span className="hidden sm:inline">{s.label}</span>
                <span className="sr-only sm:hidden">{s.label}</span>
              </button>
            );
          })}
        </div>
        <Link href={cta.getStarted.href} className={btn.dark}>
          Get the full board
        </Link>
      </div>

      <div
        ref={box}
        className="grain relative mt-3 grid place-items-center overflow-hidden rounded-[24px] p-3 sm:p-10"
        style={{
          background:
            "linear-gradient(135deg, #ffe0c9 0%, #ead9ff 50%, #d3e5ff 100%)",
        }}
      >
        <div
          aria-hidden
          className="motion-loop absolute -top-20 -left-10 size-[360px] rounded-full bg-white/40 blur-3xl"
          style={{ animation: "drift-b 12000ms ease-in-out infinite" }}
        />
        <Window
          title="Board meeting · Afterword v1"
          className="relative flex h-[600px] w-full max-w-[600px] flex-col"
          bodyClassName="flex min-h-0 flex-1 flex-col p-0"
          aside={
            <span className="hidden gap-0.5 sm:flex">
              {seats.slice(0, 5).map((s) => (
                <SeatTile
                  key={s.id}
                  seat={s.id}
                  size="xs"
                  className="ring-2 ring-white"
                />
              ))}
            </span>
          }
        >
          <div
            ref={log}
            role="log"
            aria-live="polite"
            aria-label="Sample board meeting"
            className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-4"
          >
            {items.map((it) => (
              <div
                key={it.id}
                style={
                  reduce ? undefined : { animation: "pop-in 320ms ease-out" }
                }
              >
                <Item item={it} />
              </div>
            ))}
            {isSeat(typing) && <Typing seat={typing} />}
          </div>

          <div className="relative border-t border-border p-3">
            {suggestions.length > 0 && (
              <ul className="absolute bottom-full left-3 mb-2 w-60 overflow-hidden rounded-xl border border-border bg-white text-[13px] shadow-card">
                {suggestions.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setText((v) => v.replace(/@\w*$/, `@${s.name} `));
                        input.current?.focus();
                      }}
                      className="flex w-full items-center gap-2.5 px-3 py-2 text-left hover:bg-paper"
                    >
                      <SeatTile seat={s.id} size="xs" />
                      <span className="text-ink">{s.name}</span>
                      <span className="text-ink-soft">{s.role}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {capped ? (
              <div className="flex items-center justify-between gap-3 rounded-xl bg-paper p-2 pl-3">
                <p className="text-[14px] text-ink">
                  Want the full debate, vote and report?
                </p>
                <Link href={cta.getStarted.href} className={btn.dark}>
                  Start free
                </Link>
              </div>
            ) : (
              <div className="flex items-end gap-1 rounded-xl border border-border bg-white p-1 focus-within:border-ink/30">
                <label htmlFor="demo-pitch" className="sr-only">
                  Your pitch
                </label>
                <textarea
                  ref={input}
                  id="demo-pitch"
                  rows={2}
                  maxLength={MAX_CHARS}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={onKey}
                  placeholder="Pitch your idea in one paragraph. Type @ to ask a seat."
                  className="min-h-0 flex-1 resize-none bg-transparent px-2.5 py-2 text-[15px] text-ink outline-none placeholder:text-ink-faint"
                />
                <button
                  type="button"
                  onClick={send}
                  disabled={!text.trim() || busy}
                  className={cn(btn.dark, "h-10 disabled:opacity-30")}
                >
                  <span className="hidden sm:inline">Send</span>
                  <ArrowUp className="size-4 sm:hidden" aria-label="Send" />
                </button>
              </div>
            )}
            <p className="mt-2 flex justify-between px-1 text-[12px] text-ink-faint">
              <span>Scripted demo · sample replies</span>
              <span className="tabular">
                {text.length}/{MAX_CHARS}
              </span>
            </p>
          </div>
        </Window>
      </div>
    </section>
  );
}
