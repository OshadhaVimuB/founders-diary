import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { seatById, type SeatId } from "@/lib/seats";
import { SeatTile } from "../ui";

function Foot({ seat, label }: { seat: SeatId; label: string }) {
  return (
    <div className="mt-auto flex items-center justify-between border-t border-ink/10 pt-4">
      <span className="flex items-center gap-2 text-[13px] text-ink">
        <SeatTile seat={seat} size="sm" />
        {seatById[seat].name} · {label}
      </span>
      <Link
        href="#report"
        aria-label={`See the ${label.toLowerCase()} in the sample report`}
        className="grid size-7 place-items-center rounded-full text-ink hover:bg-ink/5"
      >
        <ChevronRight className="size-4" />
      </Link>
    </div>
  );
}

const card = "flex flex-col rounded-[20px] p-6";

export function Catches() {
  return (
    <section
      aria-labelledby="catches-title"
      className="mx-auto w-full max-w-[1120px] px-5 py-16 sm:py-24"
    >
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <h2
          id="catches-title"
          className="text-[36px] leading-[1.04] text-ink sm:text-[48px]"
        >
          What the board catches
          <br />
          <span className="text-ink-faint">before your customers do</span>
        </h2>
        <p className="max-w-[300px] text-[15px] text-ink-soft">
          Findings from one sample meeting on a sample pitch, Afterword: AI
          meeting notes for agencies.
        </p>
      </div>

      <div className="mt-10 grid gap-3 md:grid-cols-6 md:grid-rows-[auto_auto]">
        <article
          className={cn(
            card,
            "min-h-[380px] bg-tint-butter md:col-span-2 md:row-span-2",
          )}
        >
          <p className="font-mono text-[12px] text-ink-soft">
            Weakness · High confidence
          </p>
          <p className="mt-auto pt-16 font-heading text-[34px] leading-[1.02] tracking-[-0.04em] text-ink">
            £0.40 a call hour.
          </p>
          <p className="mt-3 text-[17px] leading-snug text-ink">
            Unlimited calls at £12 a seat loses money past 30 hours a month.
          </p>
          <div className="mt-8">
            <Foot seat="cfo" label="Weakness" />
          </div>
        </article>

        <article
          className={cn(card, "min-h-[190px] bg-tint-blush md:col-span-2")}
        >
          <p className="text-[22px] leading-tight tracking-[-0.03em] text-ink">
            Records people who never
            <br />
            signed up, no consent flow
          </p>
          <div className="mt-6">
            <Foot seat="legal" label="Threat" />
          </div>
        </article>

        <article
          className={cn(card, "min-h-[190px] bg-tint-mint md:col-span-2")}
        >
          <p className="text-[22px] leading-tight tracking-[-0.03em] text-ink">
            I&apos;d pay £12 if action items
            <br />
            need no editing
          </p>
          <div className="mt-6">
            <Foot seat="customer" label="Opportunity" />
          </div>
        </article>

        <article className={cn(card, "bg-white md:col-span-4")}>
          <p className="text-[24px] leading-[1.25] tracking-[-0.03em] text-ink sm:text-[28px]">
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
