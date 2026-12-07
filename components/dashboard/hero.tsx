"use client";

import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { SeatAvatar, speakerName, voteStyle } from "@/components/meeting/parts";
import type { Hero as HeroData, NextUp } from "@/lib/diary/summary";
import { ScoreRing } from "./motion";

const cta =
  "inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-paper px-5 text-[15px] font-medium text-ink transition-colors hover:bg-paper/90";

const greeting = () => {
  const h = new Date().getHours();
  return h < 5 ? "Working late" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

const verdictLine: Record<string, string> = {
  go: "the board says go",
  revise: "the board wants changes",
  kill: "the board says rethink it",
};

function Votes({ votes }: Readonly<{ votes: HeroData["votes"] }>) {
  if (!votes.length) return null;
  return (
    <ul className="mt-5 flex flex-wrap gap-2">
      {votes.map((v, i) => (
        <li
          key={v.seatId}
          title={speakerName(v.seatId)}
          style={{ animationDelay: `${300 + i * 90}ms` }}
          className="flex items-center gap-2 rounded-[10px] bg-paper/10 py-1 pr-2.5 pl-1 motion-safe:animate-[pop-in_0.4s_ease-out_both]"
        >
          <SeatAvatar id={v.seatId} size="sm" />
          <span className="text-[13px] text-paper/80">
            {speakerName(v.seatId).replace("The ", "")}
          </span>
          <span className="text-[13px] font-medium text-paper">
            {voteStyle[v.decision]?.label ?? v.decision}
          </span>
        </li>
      ))}
    </ul>
  );
}

// The board at a glance: live meeting, or the latest verdict, or an invitation
export function Hero({
  name,
  hero,
  live,
  action,
  hasEntries,
}: Readonly<{
  name?: string | null;
  hero: HeroData | null;
  live: { id: string; title: string } | null;
  action?: NextUp;
  hasEntries: boolean;
}>) {
  const who = name?.trim().split(" ")[0];
  const hi = `${greeting()}${who ? `, ${who}` : ""}`;

  if (live)
    return (
      <section
        aria-label="Board in session"
        className="rise rounded-[16px] bg-ink p-6 text-paper sm:p-8"
      >
        <p className="flex items-center gap-2 text-[13px] text-paper/70">
          <span className="relative flex size-2.5" aria-hidden>
            <span className="absolute inline-flex size-full rounded-full bg-signal opacity-60 motion-safe:animate-ping" />
            <span className="relative inline-flex size-2.5 rounded-full bg-signal" />
          </span>
          Board in session
        </p>
        <h2 className="mt-3 max-w-[22ch] text-[32px] leading-[1.1] font-semibold tracking-[-0.03em] sm:text-[40px]">
          The board is meeting on {live.title}
        </h2>
        <p className="mt-3 max-w-[52ch] text-[16px] leading-relaxed text-paper/75">
          The seats are reading, debating and voting. Step in whenever you like.
        </p>
        <Link href={`/meeting/${live.id}`} className={cn(cta, "mt-6")}>
          Rejoin the meeting
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </section>
    );

  if (!hero)
    return (
      <section
        aria-label="Welcome"
        className="rise rounded-[16px] bg-ink p-6 text-paper sm:p-8"
      >
        <p className="text-[13px] text-paper/70">{hi}</p>
        <h2 className="mt-3 max-w-[20ch] text-[32px] leading-[1.1] font-semibold tracking-[-0.03em] sm:text-[40px]">
          {hasEntries
            ? "Your board is ready when you are"
            : "Bring your first idea to the board"}
        </h2>
        <p className="mt-3 max-w-[52ch] text-[16px] leading-relaxed text-paper/75">
          {hasEntries
            ? "Finish the gap check, then hold the meeting. It takes a few minutes."
            : "Upload a proposal or write one here. Five seats review it, debate it and vote."}
        </p>
        <Link href={action?.href ?? "/entries/new"} className={cn(cta, "mt-6")}>
          {action ? action.cta : "Start an entry"}
          {action ? (
            <ArrowRight className="size-4" aria-hidden />
          ) : (
            <Plus className="size-4" aria-hidden />
          )}
        </Link>
      </section>
    );

  const line = verdictLine[hero.verdict ?? ""] ?? "the board has spoken";
  return (
    <section
      aria-label="Latest verdict"
      className="rise rounded-[16px] bg-ink p-6 text-paper sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-6">
        <div className="min-w-0 flex-1 basis-[320px]">
          <p className="text-[13px] text-paper/70">{hi}</p>
          <h2 className="mt-3 text-[28px] leading-[1.12] font-semibold tracking-[-0.03em] sm:text-[36px]">
            {hero.title}: {line}
          </h2>
          {hero.summary && (
            <p className="mt-3 line-clamp-2 max-w-[62ch] text-[15px] leading-relaxed text-paper/75">
              {hero.summary}
            </p>
          )}
          <Votes votes={hero.votes} />
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {action ? (
              <Link href={action.href} className={cta}>
                {action.cta}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            ) : (
              <Link href="/entries/new" className={cta}>
                New entry
                <Plus className="size-4" aria-hidden />
              </Link>
            )}
            {hero.meetingId && (
              <Link
                href={`/report/${hero.meetingId}`}
                className="rounded-md px-1 text-[14px] text-paper/80 underline underline-offset-2 hover:text-paper"
              >
                Read the full report
              </Link>
            )}
          </div>
        </div>
        <div className="order-first mx-auto flex flex-col items-center gap-3 sm:order-last sm:mx-0">
          <ScoreRing score={hero.score} />
          {hero.delta != null && hero.delta !== 0 && (
            <span className="tabular rounded-full bg-paper/10 px-2.5 py-0.5 text-[13px]">
              {hero.delta > 0 ? "+" : ""}
              {hero.delta} vs last version
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
