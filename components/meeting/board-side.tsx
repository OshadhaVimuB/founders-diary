"use client";

import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DIMENSIONS,
  dimensionLabel,
  seatAverage,
  toScores,
  type Scores,
} from "@/lib/scoring";
import { parseJson } from "@/lib/entries/api";
import type { AgendaItem, Meeting, SeatReview, Vote } from "@/lib/meetings/api";
import { SeatAvatar, TypingDots, VoteChip, speakerName } from "./parts";

function Block({
  title,
  aside,
  children,
}: Readonly<{
  title: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}>) {
  return (
    <section
      aria-label={title}
      className="border-b border-border px-5 py-5 last:border-b-0"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-[14px] font-medium text-ink">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

// Seats with live average score, speaking state and vote
export function SeatRail({
  seats,
  reviews,
  votes,
  meeting,
}: Readonly<{
  seats: string[];
  reviews: SeatReview[];
  votes: Vote[];
  meeting: Meeting;
}>) {
  const reading = meeting.stage === "reviewing" || meeting.stage === "queued";
  return (
    <Block title="The board">
      <ul className="grid gap-1 max-lg:grid-cols-2 max-sm:grid-cols-1">
        {seats.map((id) => {
          const r = reviews.find((x) => x.seatId === id);
          const v = votes.find((x) => x.seatId === id);
          const scores = r ? toScores(parseScores(r.scores)) : null;
          const first = r ? toScores(parseScores(r.initialScores)) : null;
          const avg = scores ? seatAverage(scores) : null;
          const delta = scores && first ? avg! - seatAverage(first) : 0;
          const speaking = meeting.currentSpeaker === id;
          return (
            <li
              key={id}
              className={cn(
                "flex items-center gap-3 rounded-[12px] px-2 py-2",
                speaking && "bg-paper",
              )}
            >
              <SeatAvatar id={id} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] text-ink">
                  {speakerName(id)}
                </p>
                <p className="flex items-center gap-1.5 text-[12px] text-ink-soft">
                  {speaking ? (
                    <>
                      Speaking <TypingDots />
                    </>
                  ) : v ? (
                    "Voted"
                  ) : r ? (
                    "Reviewed"
                  ) : reading ? (
                    <>
                      <Loader2 className="size-3 animate-spin" aria-hidden />{" "}
                      Reading
                    </>
                  ) : (
                    "No review"
                  )}
                </p>
              </div>
              {v ? (
                <VoteChip decision={v.decision} />
              ) : avg !== null ? (
                <span className="tabular text-right text-[15px] text-ink">
                  {avg}
                  {delta !== 0 && (
                    <span
                      className={cn(
                        "block text-[11px]",
                        delta > 0 ? "text-vote-go" : "text-vote-kill",
                      )}
                    >
                      {delta > 0 ? `+${delta}` : delta}
                    </span>
                  )}
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
    </Block>
  );
}

const parseScores = (v: unknown) => parseJson<unknown>(v, {});

export const seatScoresOf = (reviews: SeatReview[]): Record<string, Scores> =>
  Object.fromEntries(
    reviews.map((r) => [r.seatId, toScores(parseScores(r.scores))]),
  );

// Topics where seats disagree, ranked by gap; chair mode picks the next one
export function DissentMap({
  agenda,
  chair,
  nextTopic,
  canPick,
  onPick,
}: Readonly<{
  agenda: AgendaItem[];
  chair: boolean;
  nextTopic?: string | null;
  canPick: boolean;
  onPick: (id: string) => void;
}>) {
  return (
    <Block title="Dissent map">
      {agenda.length === 0 ? (
        <p className="text-[13px] text-ink-soft">
          Splits between seats show here once the reviews are in.
        </p>
      ) : (
        <ol className="grid gap-4">
          {agenda.map((d) => (
            <li key={d.id}>
              <div className="flex items-center justify-between gap-2 text-[13px]">
                <span className="font-medium text-ink">
                  {dimensionLabel[d.dimension]}
                </span>
                <span className="tabular text-ink-faint">
                  {d.status === "done"
                    ? "Debated"
                    : nextTopic === d.id
                      ? "Up next"
                      : `${d.gap} apart`}
                </span>
              </div>
              <div className="relative mt-2 h-6" aria-hidden>
                <span className="absolute inset-x-0 top-1/2 h-px bg-border" />
                <span
                  className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-signal/60"
                  style={{ left: `${d.lowScore}%`, width: `${d.gap}%` }}
                />
                {[
                  [d.low, d.lowScore],
                  [d.high, d.highScore],
                ].map(([id, score]) => (
                  <span
                    key={id}
                    className="absolute top-0 -translate-x-1/2"
                    style={{ left: `${score}%` }}
                  >
                    <SeatAvatar id={String(id)} size="sm" />
                  </span>
                ))}
              </div>
              <p className="tabular mt-1.5 text-[12px] text-ink-soft">
                {speakerName(d.low)} {d.lowScore} · {speakerName(d.high)}{" "}
                {d.highScore}
              </p>
              {chair &&
                canPick &&
                d.status === "open" &&
                nextTopic !== d.id && (
                  <button
                    type="button"
                    onClick={() => onPick(d.id)}
                    className="mt-2 inline-flex h-8 items-center rounded-[8px] border border-border px-2.5 text-[13px] text-ink transition-colors hover:border-ink/30"
                  >
                    Discuss next
                  </button>
                )}
            </li>
          ))}
        </ol>
      )}
    </Block>
  );
}

export function BoardScores({
  scores,
  overall,
}: Readonly<{ scores: Scores | null; overall: number | null }>) {
  return (
    <Block
      title="Board scores"
      aside={
        overall !== null && (
          <span className="tabular text-[20px] leading-none tracking-[-0.04em] text-ink">
            {overall}
            <span className="text-[12px] text-ink-faint"> / 100</span>
          </span>
        )
      }
    >
      {scores ? (
        <ul className="grid gap-2.5">
          {DIMENSIONS.map((d) => (
            <li
              key={d}
              className="grid grid-cols-[84px_1fr_28px] items-center gap-3 text-[13px]"
            >
              <span className="text-ink-soft">{dimensionLabel[d]}</span>
              <span className="h-1.5 overflow-hidden rounded-full bg-paper-deep">
                <span
                  className="block h-full rounded-full bg-ink transition-[width] duration-500"
                  style={{ width: `${scores[d]}%` }}
                />
              </span>
              <span className="tabular text-right text-ink">{scores[d]}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[13px] text-ink-soft">
          Scores appear as each seat finishes reading.
        </p>
      )}
      <p className="mt-3 text-[12px] text-ink-faint">
        Weighted by seat and category. Live while the board talks.
      </p>
    </Block>
  );
}
