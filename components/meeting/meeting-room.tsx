"use client";

import { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Pause, Play, Vote as VoteIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/landing/logo";
import { PageLoading } from "@/components/app/page";
import { boardScores, overallScore } from "@/lib/scoring";
import {
  parseAgenda,
  sendFounderMessage,
  updateMeeting,
  type Message,
  type Mode,
} from "@/lib/meetings/api";
import { useMeeting } from "./use-meeting";
import { Composer, Thread } from "./chat";
import { BoardScores, DissentMap, SeatRail, seatScoresOf } from "./board-side";

const stageLabel: Record<string, string> = {
  queued: "Getting the board together",
  reviewing: "Seats are reading",
  questioning: "Questions for you",
  debating: "Debate",
  voting: "Voting",
  chairing: "The chair is summing up",
  done: "Meeting closed",
  failed: "Meeting stopped",
};

const modes: { id: Mode; label: string; hint: string }[] = [
  { id: "observer", label: "Observer", hint: "Watch, step in any time" },
  { id: "participant", label: "Participant", hint: "Seats ask you questions" },
  { id: "chair", label: "Chair", hint: "You pick the topics" },
];

const control =
  "inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-border bg-card px-3 text-[14px] text-ink transition-colors hover:border-ink/30 disabled:opacity-50";

export function MeetingRoom({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = use(params);
  const { data, error, setData, poke } = useMeeting(id);
  const [busy, setBusy] = useState(false);

  if (data === undefined)
    return (
      <div className="min-h-dvh bg-paper">
        <PageLoading error={error} />
      </div>
    );
  if (data === null)
    return (
      <div className="grid min-h-dvh place-items-center bg-paper p-6 text-center">
        <div>
          <h1 className="text-[24px] text-ink">Meeting not found</h1>
          <Link
            href="/entries"
            className="mt-2 inline-block text-[15px] text-ink-soft underline underline-offset-2"
          >
            Back to entries
          </Link>
        </div>
      </div>
    );

  const { meeting, entry, seats, messages, reviews, votes, report } = data;
  const stage = meeting.stage ?? "queued";
  const closed = stage === "done" || stage === "failed";
  const live = !closed && stage !== "chairing";
  const paused = meeting.state === "paused";
  const agenda = parseAgenda(meeting.agenda);
  const bySeat = seatScoresOf(reviews);
  const hasScores = Object.keys(bySeat).length > 0;
  const dims = hasScores ? boardScores(bySeat) : null;
  const overall =
    report?.overallScore ?? (dims ? overallScore(dims, entry?.category) : null);
  const used = messages.filter((m) => m.authorType === "founder").length;
  const backHref = entry ? `/entries/${entry.id}` : "/entries";

  const set = async (patch: Parameters<typeof updateMeeting>[1]) => {
    setBusy(true);
    try {
      const m = await updateMeeting(meeting.id, patch);
      if (m) setData((d) => (d ? { ...d, meeting: m } : d));
      poke();
    } finally {
      setBusy(false);
    }
  };

  const send = async (text: string) => {
    const msg = await sendFounderMessage(meeting, text, seats);
    poke();
    if (msg)
      setData((d) =>
        d && !d.messages.some((x) => x.id === msg.id)
          ? {
              ...d,
              messages: [...d.messages, msg as Message],
              meeting: {
                ...d.meeting,
                founderInterjections: (d.meeting.founderInterjections ?? 0) + 1,
              },
            }
          : d,
      );
  };

  const waiting =
    stage === "queued"
      ? "The board is taking their seats"
      : stage === "reviewing" && !meeting.currentSpeaker
        ? "Seats are reading your proposal"
        : stage === "voting" && votes.length < Object.keys(bySeat).length
          ? "Seats are voting"
          : null;

  return (
    <div className="flex min-h-dvh flex-col bg-paper lg:h-dvh">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border bg-paper px-4 py-2.5 sm:px-5">
        <Link
          href="/dashboard"
          aria-label="Founders Diary dashboard"
          className="hidden sm:block"
        >
          <Logo />
        </Link>
        <Link
          href={backHref}
          className="inline-flex min-w-0 items-center gap-1.5 text-[14px] text-ink-soft hover:text-ink"
        >
          <ArrowLeft className="size-4 shrink-0" aria-hidden />
          <span className="truncate">{entry?.title ?? "Entry"}</span>
        </Link>
        <span
          className={cn(
            "rounded-md px-2 py-0.5 text-[12px]",
            stage === "failed"
              ? "bg-tint-blush text-vote-kill"
              : closed
                ? "bg-paper-deep text-ink-soft"
                : paused
                  ? "bg-tint-butter text-vote-revise"
                  : "bg-tint-sky text-ink",
          )}
        >
          {paused && !closed ? "Paused" : stageLabel[stage]}
        </span>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          {!closed && (
            <div
              role="radiogroup"
              aria-label="Meeting mode"
              className="flex rounded-[10px] bg-paper-deep p-0.5"
            >
              {modes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={meeting.mode === m.id}
                  title={m.hint}
                  disabled={busy || !live}
                  onClick={() => set({ mode: m.id })}
                  className={cn(
                    "h-8 rounded-[8px] px-2.5 text-[13px] transition-colors disabled:opacity-60",
                    meeting.mode === m.id
                      ? "bg-card text-ink shadow-[0_1px_2px_rgb(18_18_18/0.08)]"
                      : "text-ink-soft hover:text-ink",
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}
          {live && stage !== "voting" && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => set({ state: paused ? "running" : "paused" })}
                className={control}
              >
                {paused ? (
                  <Play className="size-4" aria-hidden />
                ) : (
                  <Pause className="size-4" aria-hidden />
                )}
                {paused ? "Resume" : "Pause"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => set({ state: "voting" })}
                className={control}
              >
                <VoteIcon className="size-4" aria-hidden />
                Vote now
              </button>
            </>
          )}
        </div>
      </header>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[256px_minmax(0,1fr)_312px]">
        <aside className="border-border bg-paper max-lg:border-b lg:overflow-y-auto lg:border-r">
          <SeatRail
            seats={seats}
            reviews={reviews}
            votes={votes}
            meeting={meeting}
          />
        </aside>

        <main className="flex min-h-[70dvh] flex-col bg-card lg:min-h-0">
          {stage === "failed" && (
            <p
              role="alert"
              className="border-b border-border bg-tint-blush px-5 py-3 text-[14px] text-vote-kill"
            >
              {meeting.error ?? "The meeting stopped."}{" "}
              <Link href={backHref} className="underline underline-offset-2">
                Back to the entry
              </Link>
            </p>
          )}
          <Thread
            messages={messages}
            report={report}
            speaker={
              meeting.currentSpeaker === "chair" ? null : meeting.currentSpeaker
            }
            waiting={
              meeting.currentSpeaker === "chair" && !report
                ? "The chair is writing the verdict"
                : waiting
            }
          />
          <Composer
            seats={seats}
            used={used}
            disabled={
              closed
                ? "The meeting is closed."
                : stage === "chairing"
                  ? "The chair is summing up."
                  : null
            }
            onSend={send}
          />
        </main>

        <aside className="border-border bg-paper max-lg:border-t lg:overflow-y-auto lg:border-l">
          <BoardScores scores={dims} overall={overall} />
          <DissentMap
            agenda={agenda}
            chair={meeting.mode === "chair"}
            nextTopic={meeting.nextTopic}
            canPick={stage === "debating" && !busy}
            onPick={(topic) => set({ nextTopic: topic })}
          />
          {closed && meeting.tokensIn ? (
            <p className="tabular px-5 py-4 text-[12px] text-ink-faint">
              {meeting.modelCalls} model calls ·{" "}
              {(meeting.tokensIn + (meeting.tokensOut ?? 0)).toLocaleString()}{" "}
              tokens
            </p>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
