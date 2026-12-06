import Link from "next/link";
import { cn } from "@/lib/utils";
import { cta } from "@/lib/site";
import { seatById } from "@/lib/seats";
import { sampleCards } from "@/lib/marketing";
import { btn, Eyebrow, SeatTile } from "../ui";

export function FounderCards() {
  return (
    <section
      id="founder-card"
      aria-labelledby="card-title"
      className="mx-auto w-full max-w-[1120px] px-5 py-16 sm:py-20"
    >
      <div className="rounded-[28px] bg-white p-2 sm:p-3">
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {sampleCards.map((c, i) => {
            const seat = seatById[c.seat];
            return (
              <li
                key={c.no}
                className={cn(
                  "group flex aspect-[3/4] flex-col rounded-[18px] p-3 transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-1.5 hover:rotate-[-1.5deg]",
                  i === 0 ? "bg-ink text-paper" : "bg-paper text-ink",
                  i > 2 && "hidden lg:flex",
                  i === 2 && "hidden sm:flex",
                )}
              >
                <div className="flex items-center justify-between font-mono text-[10px] opacity-70">
                  <span>FOUNDER CARD</span>
                  <span>{c.no}</span>
                </div>
                <div className="mt-auto">
                  <SeatTile seat={c.seat} size="md" />
                  <p className="mt-3 text-[20px] leading-tight tracking-[-0.03em]">
                    {c.name}
                  </p>
                  <p
                    className={cn(
                      "mt-1 font-mono text-[11px]",
                      i === 0 ? "text-paper/70" : seat.textClass,
                    )}
                  >
                    {c.top}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="grid gap-8 px-5 py-10 sm:px-8 lg:grid-cols-2">
          <div>
            <Eyebrow>Founder Card</Eyebrow>
            <h2
              id="card-title"
              className="mt-3 text-[34px] leading-[1.05] text-ink sm:text-[40px]"
            >
              Turning first-time founders into seasoned ones
            </h2>
            <Link href={cta.claimCard.href} className={cn(btn.soft, "mt-6")}>
              {cta.claimCard.label}
            </Link>
          </div>
          <div className="flex flex-col gap-6">
            <div>
              <h3 className="text-[18px] tracking-[-0.02em] text-ink">
                An archetype you earn
              </h3>
              <p className="mt-1 text-[15px] leading-snug text-ink-soft">
                Your meetings shape a card with strengths, scores and badges
                like “Survived a Kill vote”. These five are sample archetypes.
              </p>
            </div>
            <div>
              <h3 className="text-[18px] tracking-[-0.02em] text-ink">
                It levels up as you revise
              </h3>
              <p className="mt-1 text-[15px] leading-snug text-ink-soft">
                Keep commitments and bring ideas back, and the card reflects it.
                Share it, or keep it to yourself.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
