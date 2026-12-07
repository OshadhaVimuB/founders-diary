import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { seatById, type SeatId } from "@/lib/seats";
import { SeatTile } from "../ui";

function Foot({
  seat,
  label,
  dark,
}: {
  seat: SeatId;
  label: string;
  dark?: boolean;
}) {
  return (
    <div
      className={cn(
        "mt-auto flex items-center justify-between border-t pt-4",
        dark ? "border-paper/15" : "border-border",
      )}
    >
      <span
        className={cn(
          "flex items-center gap-2 text-[14px]",
          dark ? "text-paper/80" : "text-ink-soft",
        )}
      >
        <SeatTile seat={seat} size="sm" />
        {seatById[seat].name} · {label}
      </span>
      <Link
        href="#report"
        aria-label={`See the ${label.toLowerCase()} in the sample report`}
        className={cn(
          "grid size-8 place-items-center rounded-lg transition-colors",
          dark
            ? "text-paper hover:bg-paper/10"
            : "text-ink hover:bg-paper-deep",
        )}
      >
        <ChevronRight className="size-4" />
      </Link>
    </div>
  );
}

const card = "flex flex-col rounded-[16px] border border-border bg-card p-6";

export function Catches() {
  return (
    <section
      aria-labelledby="catches-title"
      className="mx-auto w-full max-w-[1120px] px-5 py-16 sm:py-24"
    >
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <h2 id="catches-title" className="home-h2 text-ink">
          What the board catches
          <br />
          before your customers do
        </h2>
        <p className="max-w-[300px] text-[15px] leading-[1.5] text-ink-soft">
          Findings from one sample meeting on a sample pitch, Afterword: AI
          meeting notes for agencies.
        </p>
      </div>

      <div className="mt-12 grid gap-3 md:grid-cols-6">
        <article
          className={cn(
            card,
            "min-h-[380px] border-ink bg-ink text-paper md:col-span-2 md:row-span-2",
          )}
        >
          <p className="text-[14px] text-paper/70">Weakness, high confidence</p>
          <p className="mt-auto pt-16 text-[48px] leading-none font-semibold tracking-[-0.03em] text-paper">
            £0.40 a call hour
          </p>
          <p className="mt-3 text-[17px] leading-snug text-paper/85">
            Unlimited calls at £12 a seat loses money past 30 hours a month.
          </p>
          <div className="mt-8">
            <Foot seat="cfo" label="Weakness" dark />
          </div>
        </article>

        <article className={cn(card, "min-h-[190px] md:col-span-2")}>
          <p className="text-[22px] leading-tight text-ink">
            Records people who never signed up, no consent flow
          </p>
          <div className="mt-6">
            <Foot seat="legal" label="Threat" />
          </div>
        </article>

        <article className={cn(card, "min-h-[190px] md:col-span-2")}>
          <p className="text-[22px] leading-tight text-ink">
            I&apos;d pay £12 if action items need no editing
          </p>
          <div className="mt-6">
            <Foot seat="customer" label="Opportunity" />
          </div>
        </article>

        <article className={cn(card, "md:col-span-4")}>
          <p className="text-[26px] leading-[1.2] font-semibold tracking-[-0.02em] text-ink sm:text-[32px]">
            “Clear pain, crowded market. Why would a team switch from the notes
            their video tool already writes?”
          </p>
          <div className="mt-8">
            <Foot seat="ceo" label="Question" />
          </div>
        </article>
      </div>
    </section>
  );
}
