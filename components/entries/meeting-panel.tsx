"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { btn } from "@/components/landing/ui";
import { Panel } from "@/components/app/page";
import type { Entry, Version } from "@/lib/entries/api";
import {
  listMeetings,
  startMeeting,
  type Meeting,
  type Mode,
} from "@/lib/meetings/api";

const modes: { id: Mode; label: string; text: string }[] = [
  {
    id: "observer",
    label: "Observer",
    text: "Watch the board debate. Step in whenever you like.",
  },
  {
    id: "participant",
    label: "Participant",
    text: "Seats ask you questions and wait for your answers.",
  },
  {
    id: "chair",
    label: "Chair",
    text: "You pick which disagreement the board takes next.",
  },
];

const stageText: Record<string, string> = {
  queued: "Starting",
  reviewing: "In progress",
  questioning: "In progress",
  debating: "In progress",
  voting: "Voting",
  chairing: "Summing up",
  done: "Report ready",
  failed: "Stopped",
};

const fmt = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

// Starts a board meeting and lists past ones for this entry
export function MeetingPanel({
  entry,
  version,
}: Readonly<{ entry: Entry; version: Version }>) {
  const router = useRouter();
  const [meetings, setMeetings] = useState<Meeting[] | null>(null);
  const [mode, setMode] = useState<Mode>("participant");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    listMeetings(entry.id)
      .then((m) => live && setMeetings(m))
      .catch(() => live && setMeetings([]));
    return () => {
      live = false;
    };
  }, [entry.id]);

  const running = meetings?.find(
    (m) => m.stage !== "done" && m.stage !== "failed",
  );

  const start = async () => {
    setBusy(true);
    setFailed(false);
    try {
      const id = await startMeeting(entry, version, mode);
      router.push(`/meeting/${id}`);
    } catch {
      setBusy(false);
      setFailed(true);
    }
  };

  return (
    <Panel
      title={meetings?.length ? "Board meetings" : "Start the board meeting"}
    >
      {running ? (
        <Link
          href={`/meeting/${running.id}`}
          className={cn(btn.dark, "w-full sm:w-auto")}
        >
          Rejoin the meeting <ArrowRight className="size-4" aria-hidden />
        </Link>
      ) : (
        <>
          <p className="text-[15px] text-ink">
            Each seat reviews on their own, then the board debates where they
            split, votes, and the chair gives a verdict. It takes a few minutes.
          </p>
          <fieldset className="mt-5">
            <legend className="text-[14px] text-ink-soft">
              How do you want to take part?
            </legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {modes.map((m) => (
                <label
                  key={m.id}
                  className={cn(
                    "cursor-pointer rounded-[14px] border p-3.5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink/30",
                    mode === m.id
                      ? "border-ink bg-card"
                      : "border-border hover:border-ink/30",
                  )}
                >
                  <input
                    type="radio"
                    name="meeting-mode"
                    value={m.id}
                    checked={mode === m.id}
                    onChange={() => setMode(m.id)}
                    className="sr-only"
                  />
                  <span className="block text-[15px] font-medium text-ink">
                    {m.label}
                  </span>
                  <span className="mt-1 block text-[13px] leading-snug text-ink-soft">
                    {m.text}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <button
            type="button"
            onClick={start}
            disabled={busy}
            className={cn(btn.dark, "mt-5 disabled:opacity-50")}
          >
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {meetings?.length ? "Hold another meeting" : "Start the meeting"}
          </button>
          {failed && (
            <p role="alert" className="mt-3 text-[14px] text-destructive">
              The meeting didn&apos;t start. Try again.
            </p>
          )}
        </>
      )}
      {!!meetings?.length && (
        <ul className="mt-5 grid gap-1 border-t border-border pt-3">
          {meetings.map((m) => (
            <li key={m.id}>
              <Link
                href={m.stage === "done" ? `/report/${m.id}` : `/meeting/${m.id}`}
                className="flex items-center justify-between gap-3 rounded-[10px] px-2 py-2 text-[14px] hover:bg-paper"
              >
                <span className="text-ink">
                  {fmt(m.createdAt)}
                  <span className="text-ink-soft capitalize"> · {m.mode}</span>
                </span>
                <span className="text-ink-soft">
                  {stageText[m.stage ?? "queued"]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
