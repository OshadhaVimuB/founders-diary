"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Loader2,
  SendHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { dimensionLabel } from "@/lib/scoring";
import {
  MAX_FOUNDER_MESSAGES,
  handle,
  parseChanges,
  parseRecommendations,
  type Message,
  type Report,
} from "@/lib/meetings/api";
import { SeatAvatar, TypingDots, VoteChip, speakerName } from "./parts";
import { usePaced } from "./use-paced";

function Changes({ value }: Readonly<{ value: unknown }>) {
  const changes = parseChanges(value);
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
            {up ? (
              <ArrowUp className="size-3" aria-hidden />
            ) : (
              <ArrowDown className="size-3" aria-hidden />
            )}
            {dimensionLabel[c.dimension] ?? c.dimension} {c.from} to {c.to}
          </li>
        );
      })}
    </ul>
  );
}

// Renders [s2.l3] line citations as small markers instead of raw ids
function WithCitations({ text }: Readonly<{ text: string }>) {
  const parts = text.split(/(\[s\d+(?:\.l\d+)?(?:,\s*s\d+(?:\.l\d+)?)*\])/g);
  return (
    <>
      {parts.map((p, i) =>
        /^\[s\d/.test(p) ? (
          <span
            key={i}
            title={`Proposal ${p.slice(1, -1)}`}
            className="mx-0.5 inline-block rounded-[5px] bg-paper-deep px-1 align-[1px] font-mono text-[12px] text-ink-soft"
          >
            {p
              .slice(1, -1)
              .replace(/\.l/g, " line ")
              .replace(/s(\d+)/g, "§$1")}
          </span>
        ) : (
          p.replace(/\s+(?=[.,;])/g, "")
        ),
      )}
    </>
  );
}

function Verdict({ report }: Readonly<{ report: Report }>) {
  const recs = parseRecommendations(report.recommendations);
  return (
    <li className="rounded-[16px] bg-ink p-5 text-paper sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="text-[16px] font-medium">The chair&apos;s verdict</h3>
        <VoteChip decision={report.verdict} />
        <span className="tabular ml-auto text-[48px] leading-none font-semibold tracking-[-0.03em]">
          {report.overallScore ?? "–"}
          <span className="text-[14px] text-paper/60"> / 100</span>
        </span>
      </div>
      <p className="mt-3 text-[15px] leading-relaxed text-paper/90">
        {report.chairSummary}
      </p>
      {(report.riskiestAssumption || report.experiment) && (
        <dl className="mt-4 grid gap-3 border-t border-paper/15 pt-4 text-[14px] sm:grid-cols-2">
          {report.riskiestAssumption && (
            <div>
              <dt className="text-paper/60">Riskiest assumption</dt>
              <dd className="mt-0.5">{report.riskiestAssumption}</dd>
            </div>
          )}
          {report.experiment && (
            <div>
              <dt className="text-paper/60">Test it next</dt>
              <dd className="mt-0.5">{report.experiment}</dd>
            </div>
          )}
        </dl>
      )}
      {recs.length > 0 && (
        <ol className="mt-4 grid gap-2 border-t border-paper/15 pt-4 text-[14px]">
          {recs.map((r, i) => (
            <li key={i} className="flex gap-3">
              <span className="tabular text-paper/50">{i + 1}</span>
              <span>
                {r.text}
                {r.seatId && (
                  <span className="text-paper/50">
                    {" "}
                    · {speakerName(r.seatId)}
                  </span>
                )}
              </span>
            </li>
          ))}
        </ol>
      )}
      {report.meetingId && (
        <Link
          href={`/report/${report.meetingId}`}
          className="mt-5 inline-flex h-9 items-center gap-2 rounded-[10px] bg-paper px-4 text-[14px] font-medium text-ink transition-colors hover:bg-paper/90"
        >
          Open the full report <ArrowRight className="size-4" aria-hidden />
        </Link>
      )}
    </li>
  );
}

// The first n words of a text, keeping its spacing and line breaks
function cutWords(text: string, n: number) {
  let seen = 0;
  let out = "";
  for (const part of text.split(/(\s+)/)) {
    if (part.trim()) {
      if (seen === n) break;
      seen += 1;
    }
    out += part;
  }
  return out.trimEnd();
}

function Caret() {
  return (
    <span
      aria-hidden
      style={{ animation: "blink 1s steps(1) infinite" }}
      className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[3px] bg-ink-soft"
    />
  );
}

const kindLabel: Record<string, string> = {
  opening: "Opening view",
  followup: "Follow-up",
};

function Bubble({
  m,
  words,
  onSkip,
}: Readonly<{ m: Message; words?: number; onSkip?: () => void }>) {
  if (m.authorType === "founder")
    return (
      <li className="flex justify-end">
        <div className="max-w-[85%] rounded-[16px] rounded-br-[6px] bg-founder px-4 py-2.5 text-[15px] leading-snug whitespace-pre-line text-paper">
          {m.content}
        </div>
      </li>
    );
  if (m.kind === "brief")
    return (
      <li className="rounded-[14px] border border-border bg-paper px-4 py-3.5">
        <p className="text-[13px] font-medium text-ink">
          How the board understood your idea
        </p>
        <p className="mt-1.5 text-[14px] leading-snug whitespace-pre-line text-ink-soft">
          {m.content}
        </p>
      </li>
    );
  if (m.kind === "memory")
    return (
      <li className="rounded-[14px] border border-border bg-paper px-4 py-3 text-[14px] leading-snug whitespace-pre-line text-ink-soft">
        {m.content}
      </li>
    );
  if (m.authorType === "moderator" && m.kind !== "chair")
    return (
      <li className="px-6 text-center text-[13px] leading-snug text-ink-soft">
        {m.content}
      </li>
    );
  if (m.kind === "chair") return null;
  const id = m.seatId ?? "";
  const typing = words !== undefined;
  const asks = m.kind === "question" || m.kind === "followup";
  return (
    <li
      className={cn("flex gap-3", typing && "cursor-pointer")}
      onClick={typing ? onSkip : undefined}
      title={typing ? "Click to show the whole message" : undefined}
    >
      <SeatAvatar id={id} />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 text-[13px]">
          <span className="font-medium text-ink">{speakerName(id)}</span>
          {kindLabel[m.kind ?? ""] && (
            <span className="text-ink-faint">{kindLabel[m.kind ?? ""]}</span>
          )}
          {asks && (
            <span className="rounded-md bg-founder-tint px-1.5 py-0.5 text-[12px] text-founder">
              Question for you
            </span>
          )}
          {m.kind === "vote" && <VoteChip decision={m.reaction} />}
        </p>
        {typing ? (
          <p className="mt-0.5 text-[15px] leading-snug whitespace-pre-line text-ink">
            <span className="sr-only">{m.content}</span>
            <span aria-hidden>{cutWords(m.content, words)}</span>
            <Caret />
          </p>
        ) : (
          <>
            <p className="mt-0.5 text-[15px] leading-snug whitespace-pre-line text-ink">
              <WithCitations text={m.content} />
            </p>
            <Changes value={m.scoreChanges} />
          </>
        )}
      </div>
    </li>
  );
}

export function Thread({
  messages,
  report,
  speaker,
  waiting,
}: Readonly<{
  messages: Message[];
  report: Report | null;
  speaker?: string | null;
  waiting: string | null;
}>) {
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const paced = usePaced(messages);
  const shownReport = report && !paced.busy ? report : null;
  const who = paced.busy ? paced.typing : (speaker ?? null);
  const note = paced.busy ? null : waiting;
  const count =
    paced.visible.length +
    (shownReport ? 1 : 0) +
    (who || note ? 1 : 0) +
    (paced.streaming?.words ?? 0);

  // Follow new messages unless the founder has scrolled up to read
  useEffect(() => {
    const el = box.current;
    const near = !el || el.scrollHeight - el.scrollTop - el.clientHeight < 240;
    if (near) end.current?.scrollIntoView({ block: "end" });
  }, [count]);

  return (
    <div
      ref={box}
      className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6"
      aria-live="polite"
      aria-relevant="additions"
    >
      <ol className="grid gap-5">
        {paced.visible.map((m) => (
          <Bubble
            key={m.id}
            m={m}
            words={
              paced.streaming?.id === m.id ? paced.streaming.words : undefined
            }
            onSkip={paced.skip}
          />
        ))}
        {shownReport && <Verdict report={shownReport} />}
      </ol>
      {(who || note) && (
        <p className="mt-5 flex items-center gap-2 text-[13px] text-ink-soft">
          {who ? <SeatAvatar id={who} size="sm" /> : null}
          {who ? `${speakerName(who)} is typing` : note}
          <TypingDots />
        </p>
      )}
      <div ref={end} />
    </div>
  );
}

export function Composer({
  seats,
  used,
  disabled,
  onSend,
}: Readonly<{
  seats: string[];
  used: number;
  disabled: string | null;
  onSend: (text: string) => Promise<void>;
}>) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const left = Math.max(0, MAX_FOUNDER_MESSAGES - used);
  const blocked =
    disabled ??
    (left === 0 ? "You've used every message for this meeting." : null);

  const send = async () => {
    const t = text.trim();
    if (!t || busy || blocked) return;
    setBusy(true);
    setFailed(false);
    try {
      await onSend(t);
      setText("");
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
      input.current?.focus();
    }
  };

  const mention = (id: string) => {
    const h = `${handle(id)} `;
    setText((t) => (t.includes(h.trim()) ? t : `${h}${t}`));
    input.current?.focus();
  };

  return (
    <div className="border-t border-border bg-card px-4 pt-3 pb-4 sm:px-6">
      <div className="flex flex-wrap items-center gap-1.5">
        {seats.map((id) => (
          <button
            key={id}
            type="button"
            disabled={!!blocked}
            onClick={() => mention(id)}
            className="inline-flex h-7 items-center gap-1.5 rounded-full border border-border pr-2.5 pl-1 text-[12px] text-ink-soft transition-colors hover:border-ink/30 hover:text-ink disabled:opacity-50"
          >
            <SeatAvatar id={id} size="sm" />
            {handle(id)}
          </button>
        ))}
      </div>
      <form
        className="mt-2.5 flex items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <label htmlFor="meeting-message" className="sr-only">
          Message the board
        </label>
        <textarea
          id="meeting-message"
          ref={input}
          rows={2}
          maxLength={1200}
          value={text}
          disabled={!!blocked}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          placeholder={
            blocked ?? "Answer a question, add a fact, or @mention a seat"
          }
          className="min-h-11 flex-1 resize-none rounded-[12px] border border-input bg-card px-3.5 py-2.5 text-[15px] leading-snug text-ink outline-none placeholder:text-ink-faint focus:border-ink disabled:bg-paper"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={!text.trim() || busy || !!blocked}
          className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-ink text-paper transition-colors hover:bg-ink/85 disabled:opacity-40"
        >
          {busy ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <SendHorizontal className="size-4" aria-hidden />
          )}
        </button>
      </form>
      <p className="tabular mt-2 text-[12px] text-ink-faint">
        {failed ? (
          <span role="alert" className="text-destructive">
            Your message didn&apos;t send. Try again.
          </span>
        ) : blocked ? null : (
          `${left} of ${MAX_FOUNDER_MESSAGES} messages left. The board replies after the current turn.`
        )}
      </p>
    </div>
  );
}
