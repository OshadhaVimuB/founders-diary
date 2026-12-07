import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { SeatId } from "@/lib/seats";
import { SeatPortrait } from "@/components/seats/portrait";

export const btn = {
  dark: "inline-flex h-[var(--btn-h)] items-center justify-center gap-2 rounded-[var(--btn-radius)] bg-ink px-5 text-[15px] font-medium text-paper transition-colors hover:bg-ink/85",
  soft: "inline-flex h-[var(--btn-h)] items-center justify-center gap-2 rounded-[var(--btn-radius)] bg-paper-deep px-5 text-[15px] font-medium text-ink transition-colors hover:bg-wallpaper-deep",
  light:
    "inline-flex h-[var(--btn-h)] items-center justify-center gap-2 rounded-[var(--btn-radius)] bg-card px-5 text-[15px] font-medium text-ink shadow-[0_1px_2px_rgb(31_27_22/0.06)] transition-colors hover:bg-paper",
};

export function Eyebrow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <p className={cn("eyebrow", className)}>{children}</p>;
}

// Seat tile: the seat's portrait, sized like the old initials tile
export function SeatTile({
  seat,
  size = "md",
  className,
}: {
  seat: SeatId;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}) {
  return <SeatPortrait id={seat} size={size} className={className} />;
}

// Section intro: headline on the left, paragraph on the right
export function SectionIntro({
  title,
  text,
  id,
  aside,
}: {
  eyebrow?: string;
  title: ReactNode;
  text?: string;
  id: string;
  aside?: ReactNode;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
      <h2 id={id} className="home-h2 text-ink">
        {title}
      </h2>
      {aside ?? (
        <p className="max-w-[460px] text-[17px] leading-[1.5] text-ink-soft lg:justify-self-end">
          {text}
        </p>
      )}
    </div>
  );
}
