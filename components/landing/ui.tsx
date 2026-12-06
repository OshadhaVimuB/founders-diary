import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { seatById, type SeatId } from "@/lib/seats";

export const btn = {
  dark: "inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-ink px-4 text-[15px] font-medium text-paper transition-colors hover:bg-ink/85",
  soft: "inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-paper-deep px-4 text-[15px] font-medium text-ink transition-colors hover:bg-[#e2ded5]",
  light:
    "inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-white px-4 text-[15px] font-medium text-ink shadow-[0_1px_2px_rgb(18_18_18/0.06)] transition-colors hover:bg-paper",
};

export function Eyebrow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <p className={cn("eyebrow text-ink", className)}>{children}</p>;
}

// Rounded seat tile with initials in the seat colour
export function SeatTile({
  seat,
  size = "md",
  className,
}: {
  seat: SeatId;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}) {
  const s = seatById[seat];
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center font-mono font-medium text-white",
        s.bgClass,
        size === "xs" && "size-4 rounded-[5px] text-[7px]",
        size === "sm" && "size-6 rounded-[7px] text-[9px]",
        size === "md" && "size-9 rounded-[10px] text-[11px]",
        size === "lg" && "size-12 rounded-[14px] text-sm",
        className,
      )}
    >
      {s.initials}
    </span>
  );
}

// Section intro: eyebrow, headline on the left, paragraph on the right
export function SectionIntro({
  eyebrow,
  title,
  text,
  id,
  aside,
}: {
  eyebrow: string;
  title: ReactNode;
  text?: string;
  id: string;
  aside?: ReactNode;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2
          id={id}
          className="mt-3 text-[36px] leading-[1.04] text-ink sm:text-[48px]"
        >
          {title}
        </h2>
      </div>
      {aside ?? (
        <p className="max-w-[460px] text-[17px] leading-[1.45] text-ink-soft lg:justify-self-end">
          {text}
        </p>
      )}
    </div>
  );
}
