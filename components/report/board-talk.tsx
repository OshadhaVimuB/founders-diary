"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, Loader2, SendHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { dimensionLabel } from "@/lib/scoring";
import { SeatAvatar, speakerName } from "@/components/meeting/parts";
import {
  askBoard,
  saveChallenge,
  type Change,
  type Line,
  type Outcome,
  type Reply,
} from "@/lib/meetings/chat";
import type { Finding, ReportData } from "@/lib/meetings/report";

const field =
  "min-h-16 w-full resize-none rounded-[10px] border border-input bg-card px-3 py-2 text-[14px] leading-snug text-ink outline-none placeholder:text-ink-faint focus:border-ink";
const small =
  "inline-flex h-8 items-center gap-1.5 rounded-md bg-ink px-3 text-[13px] font-medium text-paper hover:bg-ink/85 disabled:opacity-40";

export function ChangeChips({ changes }: Readonly<{ changes: Change[] }>) {
  if (!changes.length) return null;
  return (
    <ul className="mt-2 flex flex-wrap gap-1.5">
      {changes.map((c) => {
        const up = c.to > c.from;
        return (
          <li
            key={c.dimension}
            title={c.reason}
            className={cn(
              "tabular inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[12px]",
              up ? "bg-tint-mint text-vote-go" : "bg-tint-blush text-vote-kill",
            )}
          >
            {up ? <ArrowUp className="size-3" aria-hidden /> : <ArrowDown className="size-3" aria-hidden />}
            {dimensionLabel[c.dimension]} {c.from} to {c.to}
          </li>
        );
      })}
    </ul>
  );
}

// Answer a report question; the seat replies and may move its scores
export function AnswerQuestion({
  data,
  seatId,
  question,
  onChanges,
}: Readonly<{
  data: ReportData;
  seatId: string;
  question: string;
  onChanges: (seatId: string, changes: Change[]) => Promise<void>;
}>) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reply, setReply] = useState<Reply | null>(null);

  const send = async () => {
    const t = text.trim();
    if (!t || busy) return;
    setBusy(true);
    setFailed(false);
    try {
      const r = await askBoard(data, { mode: "answer", seatId, message: t, target: `Your question: ${question}` });
      await onChanges(seatId, r.changes);
      setReply(r);
      setText("");
    } catch {
      setFailed(true);
    }
    setBusy(false);
  };

  return (
    <div className="mt-2">
      {reply && (
        <div className="rounded-[10px] bg-paper px-3 py-2 text-[14px] leading-snug text-ink">
          <p>{reply.reply}</p>
          <ChangeChips changes={reply.changes} />
        </div>
      )}
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-1 text-[12px] text-ink-soft print:hidden underline-offset-2 hover:text-ink hover:underline"
        >
          {reply ? "Answer again" : "Answer"}
        </button>
      ) : (
        <div className="mt-2 grid gap-2 print:hidden">
          <label className="sr-only" htmlFor={`a-${seatId}-${question.slice(0, 12)}`}>
            Your answer to {speakerName(seatId)}
          </label>
          <textarea
            id={`a-${seatId}-${question.slice(0, 12)}`}
            className={field}
            maxLength={1200}
            value={text}
            disabled={busy}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Answer ${speakerName(seatId)} with facts`}
          />
          <div className="flex items-center gap-2">
            <button type="button" className={small} disabled={busy || !text.trim()} onClick={send}>
              {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <SendHorizontal className="size-3.5" aria-hidden />}
              Send
            </button>
            {failed && (
              <span role="alert" className="text-[12px] text-destructive">
                The board did not reply. Try again.
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const outcomeLabel: Record<Outcome, string> = {
  defend: "The seat stands by this finding.",
  soften: "The seat softened this finding.",
  withdraw: "The seat withdrew this finding.",
};

// Argue against a finding; the seat defends, softens or withdraws it
export function ChallengeFinding({
  data,
  finding,
  onWithdrawn,
}: Readonly<{ data: ReportData; finding: Finding; onWithdrawn: () => void }>) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reply, setReply] = useState<Reply | null>(null);
  if (!finding.seatId) return null;
  const seatId = finding.seatId;

  const send = async () => {
    const t = text.trim();
    if (!t || busy) return;
    setBusy(true);
    setFailed(false);
    try {
      const r = await askBoard(data, { mode: "challenge", seatId, message: t, target: `Your finding: ${finding.text}` });
      await saveChallenge(finding.id, seatId, t, r);
      setReply(r);
      setText("");
      if (r.outcome === "withdraw") onWithdrawn();
    } catch {
      setFailed(true);
    }
    setBusy(false);
  };

  return (
    <div className="mt-1.5">
      {reply && (
        <div className="mt-1 rounded-[10px] bg-paper px-3 py-2 text-[14px] leading-snug text-ink">
          <p className="text-[12px] font-medium text-ink-soft">{outcomeLabel[reply.outcome ?? "defend"]}</p>
          <p className="mt-0.5">{reply.reply}</p>
        </div>
      )}
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-[12px] text-ink-faint print:hidden underline-offset-2 hover:text-ink hover:underline"
        >
          Challenge
        </button>
      ) : (
        <div className="mt-2 grid gap-2 print:hidden">
          <label className="sr-only" htmlFor={`c-${finding.id}`}>
            Your argument against this finding
          </label>
          <textarea
            id={`c-${finding.id}`}
            className={field}
            maxLength={1200}
            value={text}
            disabled={busy}
            onChange={(e) => setText(e.target.value)}
            placeholder="Why is this finding wrong? Give facts, not hope"
          />
          <div className="flex items-center gap-2">
            <button type="button" className={small} disabled={busy || !text.trim()} onClick={send}>
              {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <SendHorizontal className="size-3.5" aria-hidden />}
              Challenge
            </button>
            {failed && (
              <span role="alert" className="text-[12px] text-destructive">
                Could not send. Try again.
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Private 1:1 chat with one seat about this report
export function SeatChat({ data }: Readonly<{ data: ReportData }>) {
  const seatIds = data.reviews.map((r) => r.seatId);
  const [seat, setSeat] = useState(seatIds[0] ?? "");
  const [threads, setThreads] = useState<Record<string, Line[]>>({});
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  if (!seatIds.length) return null;
  const thread = threads[seat] ?? [];

  const send = async () => {
    const t = text.trim();
    if (!t || busy) return;
    const next: Line[] = [...thread, { role: "founder", text: t }];
    setThreads((x) => ({ ...x, [seat]: next }));
    setText("");
    setBusy(true);
    setFailed(false);
    try {
      const show = (reply: string) =>
        setThreads((x) => ({ ...x, [seat]: [...next, { role: "seat", text: reply }] }));
      const r = await askBoard(data, {
        mode: "chat",
        seatId: seat,
        message: t,
        history: thread,
        onText: (soFar) => {
          setBusy(false);
          show(soFar);
        },
      });
      show(r.reply);
      requestAnimationFrame(() => end.current?.scrollIntoView({ block: "nearest" }));
    } catch {
      setFailed(true);
    }
    setBusy(false);
  };

  return (
    <div>
      <div role="tablist" aria-label="Choose a seat" className="flex flex-wrap gap-1.5">
        {seatIds.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={id === seat}
            onClick={() => setSeat(id)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full border pr-3 pl-1 text-[13px] transition-colors",
              id === seat ? "border-ink bg-ink text-paper" : "border-border text-ink-soft hover:border-ink/30 hover:text-ink",
            )}
          >
            <SeatAvatar id={id} size="sm" />
            {speakerName(id)}
          </button>
        ))}
      </div>
      <ul className="mt-4 grid gap-3" aria-live="polite">
        {thread.length === 0 && (
          <li className="text-[13px] text-ink-soft">
            Ask {speakerName(seat)} anything about this report. Only you see this chat, and it is not saved.
          </li>
        )}
        {thread.map((l, i) =>
          l.role === "founder" ? (
            <li key={i} className="flex justify-end">
              <p className="max-w-[85%] rounded-[14px] rounded-br-[5px] bg-founder px-3.5 py-2 text-[14px] leading-snug text-paper">{l.text}</p>
            </li>
          ) : (
            <li key={i} className="flex gap-2.5">
              <SeatAvatar id={seat} size="sm" />
              <p className="text-[14px] leading-snug text-ink">{l.text}</p>
            </li>
          ),
        )}
        {busy && (
          <li className="flex items-center gap-2 text-[13px] text-ink-soft">
            <Loader2 className="size-3.5 animate-spin" aria-hidden />
            {speakerName(seat)} is typing
          </li>
        )}
        <div ref={end} />
      </ul>
      <form
        className="mt-3 flex items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <label htmlFor="seat-chat" className="sr-only">
          Message {speakerName(seat)}
        </label>
        <textarea
          id="seat-chat"
          rows={2}
          maxLength={1200}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          placeholder={`Message ${speakerName(seat)}`}
          className={cn(field, "min-h-11 flex-1")}
        />
        <button type="submit" aria-label="Send" disabled={!text.trim() || busy} className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-ink text-paper hover:bg-ink/85 disabled:opacity-40">
          <SendHorizontal className="size-4" aria-hidden />
        </button>
      </form>
      {failed && (
        <p role="alert" className="mt-2 text-[12px] text-destructive">
          The seat did not reply. Try again.
        </p>
      )}
    </div>
  );
}
