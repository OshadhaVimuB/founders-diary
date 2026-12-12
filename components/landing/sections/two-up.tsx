import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { audiences } from "@/lib/marketing";
import type { SeatId } from "@/lib/seats";
import { btn, SeatTile } from "../ui";

const tileSeats: SeatId[] = ["ceo", "customer", "cfo", "cto", "investor"];

function Audiences() {
  return (
    <ul className="flex flex-wrap gap-2">
      {audiences.map((a, i) => (
        <li
          key={a.who}
          className="flex items-center gap-2 rounded-[10px] border border-border bg-card py-1.5 pr-3 pl-1.5 text-[14px] text-ink"
        >
          <SeatTile seat={tileSeats[i]} size="sm" />
          {a.who}
        </li>
      ))}
    </ul>
  );
}

export function TwoUp() {
  return (
    <section
      aria-label="Who it's for and pricing"
      className="mx-auto grid w-full max-w-[1240px] gap-3 px-5 py-16 sm:py-20 lg:grid-cols-2"
    >
      <div className="flex flex-col rounded-[20px] border border-border bg-paper-deep p-7 sm:p-9">
        <h2 className="home-h2 text-ink">
          Anyone with an idea
          <br />
          on the line
        </h2>
        <p className="mt-3 max-w-[380px] text-[15px] leading-snug text-ink-soft">
          Cheaper than an advisor, more honest than a friend, and it remembers
          what you said last time.
        </p>
        <Link
          href="/pricing#compare"
          className={cn(btn.dark, "mt-6 self-start")}
        >
          Compare the options
        </Link>
        <div className="mt-10">
          <Audiences />
        </div>
      </div>

      <div className="relative flex flex-col overflow-hidden rounded-[20px] bg-ink p-7 text-paper sm:p-9">
        <h2 className="home-h2">Free while we build</h2>
        <p className="mt-3 max-w-[380px] text-[15px] leading-snug text-paper/70">
          Every feature that exists today is free during beta. Paid plans come
          later, and prices are not set yet.
        </p>
        <ul className="mt-8 flex flex-col gap-2.5 text-[15px]">
          {[
            "Board meetings with five seats",
            "Board report with scores",
            "Your founder diary and card",
          ].map((t) => (
            <li key={t} className="flex items-center gap-2.5">
              <Check className="size-4 text-signal" aria-hidden />
              {t}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap gap-2 pt-10">
          <Link href="/signup" className={cn(btn.light, "bg-paper")}>
            Start free
          </Link>
          <Link
            href="/pricing"
            className="inline-flex h-11 items-center rounded-[10px] px-4 text-[15px] text-paper hover:bg-paper/10"
          >
            See planned tiers
          </Link>
        </div>
      </div>
    </section>
  );
}
