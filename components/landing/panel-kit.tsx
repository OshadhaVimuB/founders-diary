import type { ReactNode } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { seatById, seats, type SeatId } from "@/lib/seats";
import { SeatTile } from "./ui";

// Shared pieces for product panels and the live demo

export function Window({
  title,
  children,
  className,
  bodyClassName,
  aside,
}: {
  title: string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  aside?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-white/60 bg-white shadow-card",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
        <p className="truncate text-[13px] text-ink">{title}</p>
        <span className="flex shrink-0 items-center gap-2">
          {aside}
          <span className="rounded bg-paper px-1.5 py-0.5 font-mono text-[10px] text-ink-soft uppercase">
            Sample
          </span>
        </span>
      </div>
      <div className={cn("p-4", bodyClassName)}>{children}</div>
    </div>
  );
}

// Colours @Seat mentions inside message text
export function Mentions({ text }: { text: string }) {
  return (
    <>
      {text.split(/(@\w+)/g).map((part, i) => {
        const seat = seats.find(
          (s) => `@${s.name}`.toLowerCase() === part.toLowerCase(),
        );
        return seat ? (
          <span key={i} className={cn("font-medium", seat.textClass)}>
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        );
      })}
    </>
  );
}

export function ScoreChip({
  label,
  from,
  to,
}: {
  label: string;
  from?: number;
  to: number;
}) {
  const up = from !== undefined && to > from;
  const down = from !== undefined && to < from;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[12px] text-ink",
        up ? "bg-tint-mint" : down ? "bg-tint-blush" : "bg-paper",
      )}
    >
      {up && <TrendingUp className="size-3.5" aria-hidden />}
      {down && <TrendingDown className="size-3.5" aria-hidden />}
      {label}
      {from !== undefined && (
        <span className="text-ink-faint line-through">{from}</span>
      )}
      <span className="font-medium">{to}</span>
    </span>
  );
}

export function Msg({
  seat,
  text,
  quote,
  meta,
  score,
}: {
  seat: SeatId;
  text: string;
  quote?: string;
  meta?: string;
  score?: { label: string; from?: number; to: number };
}) {
  const s = seatById[seat];
  return (
    <div className="flex gap-2.5">
      <SeatTile seat={seat} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="text-[12px]">
          <span className={cn("font-medium", s.textClass)}>{s.name}</span>
          {meta && <span className="ml-1.5 text-ink-faint">{meta}</span>}
        </p>
        {quote && (
          <p className="mt-1 border-l-2 border-border pl-2 text-[12px] text-ink-soft">
            {quote}
          </p>
        )}
        <p className="mt-0.5 text-[14px] leading-snug text-ink">
          <Mentions text={text} />
        </p>
        {score && (
          <div className="mt-2">
            <ScoreChip {...score} />
          </div>
        )}
      </div>
    </div>
  );
}

export function You({ text, meta }: { text: string; meta?: string }) {
  return (
    <div className="ml-auto max-w-[80%]">
      <div className="rounded-2xl rounded-br-md bg-ink px-3.5 py-2.5 text-[14px] leading-snug text-paper">
        {text}
      </div>
      {meta && (
        <p className="mt-1 text-right text-[11px] text-ink-faint">{meta}</p>
      )}
    </div>
  );
}

export function VoteTiles({
  go,
  revise,
  kill,
}: {
  go: number;
  revise: number;
  kill: number;
}) {
  return (
    <div className="grid grid-cols-3 gap-2 text-center">
      {(
        [
          ["Go", go, "bg-tint-mint"],
          ["Revise", revise, "bg-tint-butter"],
          ["Kill", kill, "bg-tint-blush"],
        ] as const
      ).map(([k, v, c]) => (
        <div key={k} className={cn("rounded-xl py-4", c)}>
          <p className="font-heading text-[34px] leading-none text-ink">{v}</p>
          <p className="mt-1 text-[12px] text-ink">{k}</p>
        </div>
      ))}
    </div>
  );
}

export function Divider({ label }: { label: string }) {
  return (
    <p className="flex items-center gap-3 text-[11px] text-ink-faint">
      <span className="h-px flex-1 bg-border" />
      {label}
      <span className="h-px flex-1 bg-border" />
    </p>
  );
}

export function Typing({ seat }: { seat: SeatId }) {
  return (
    <p className="flex items-center gap-2 text-[13px]">
      <SeatTile seat={seat} size="xs" />
      <span className="busy">{seatById[seat].name} is typing…</span>
    </p>
  );
}
