import { cn } from "@/lib/utils";
import { SeatTile } from "@/components/landing/ui";
import { isSeatId } from "@/lib/board/seating";
import { seatName } from "@/lib/entries/categories";

export function SeatAvatar({
  id,
  size = "md",
}: Readonly<{ id: string; size?: "sm" | "md" }>) {
  if (isSeatId(id)) return <SeatTile seat={id} size={size} />;
  const label = id === "chair" ? "CH" : seatName(id).slice(0, 2).toUpperCase();
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center bg-ink font-mono font-medium text-paper",
        size === "sm" && "size-6 rounded-[7px] text-[9px]",
        size === "md" && "size-9 rounded-[10px] text-[11px]",
      )}
    >
      {label}
    </span>
  );
}

export const voteStyle: Record<string, { label: string; className: string }> = {
  go: { label: "Go", className: "bg-tint-mint text-vote-go" },
  revise: { label: "Revise", className: "bg-tint-butter text-vote-revise" },
  kill: { label: "Kill", className: "bg-tint-blush text-vote-kill" },
};

export function VoteChip({ decision }: Readonly<{ decision?: string | null }>) {
  const v = voteStyle[decision ?? ""];
  if (!v) return null;
  return (
    <span
      className={cn(
        "rounded-md px-1.5 py-0.5 text-[12px] font-medium",
        v.className,
      )}
    >
      {v.label}
    </span>
  );
}

export function TypingDots() {
  return (
    <span aria-hidden className="inline-flex items-center gap-[3px]">
      {[0, 150, 300].map((d) => (
        <span
          key={d}
          style={{ animationDelay: `${d}ms` }}
          className="size-1.5 rounded-full bg-ink-faint motion-safe:animate-pulse"
        />
      ))}
    </span>
  );
}

export const speakerName = (id?: string | null) =>
  !id ? "" : id === "chair" ? "The chair" : seatName(id);
