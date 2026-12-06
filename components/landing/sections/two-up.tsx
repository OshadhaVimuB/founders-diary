import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { audiences } from "@/lib/marketing";
import type { SeatId } from "@/lib/seats";
import { btn, Eyebrow, SeatTile } from "../ui";

const tileSeats: SeatId[] = ["ceo", "customer", "cfo", "cto", "investor"];

function Row({ dir }: { dir: "left" | "right" }) {
  const list = dir === "left" ? audiences : [...audiences].reverse();
  return (
    <div className="mask-fade-x flex overflow-hidden">
      <ul
        className="motion-loop flex shrink-0 gap-2 pr-2"
        style={{ animation: `marquee-${dir} 40000ms linear infinite` }}
      >
        {[...list, ...list].map((a, i) => (
          <li
            key={i}
            aria-hidden={i >= list.length}
            className="flex items-center gap-2 rounded-full bg-white py-1.5 pr-4 pl-1.5 text-[14px] whitespace-nowrap text-ink"
          >
            <SeatTile
              seat={tileSeats[audiences.indexOf(a)]}
              size="sm"
              className="rounded-full"
            />
            {a.who}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TwoUp() {
  return (
    <section
      aria-label="Who it's for and pricing"
      className="mx-auto grid w-full max-w-[1120px] gap-3 px-5 py-16 sm:py-20 lg:grid-cols-2"
    >
      <div className="flex flex-col rounded-[24px] bg-paper-deep p-7 sm:p-9">
        <Eyebrow>Who it&apos;s for</Eyebrow>
        <h2 className="mt-3 text-[30px] leading-[1.08] text-ink sm:text-[34px]">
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
        <div className="mt-10 flex flex-col gap-2">
          <Row dir="left" />
          <Row dir="right" />
        </div>
      </div>

      <div className="relative flex flex-col overflow-hidden rounded-[24px] bg-ink p-7 text-paper sm:p-9">
        <svg
          aria-hidden
          viewBox="0 0 200 200"
          className="motion-loop pointer-events-none absolute -right-16 -bottom-16 size-[320px] opacity-25"
          style={{ animation: "spin-slow 90000ms linear infinite" }}
        >
          <circle
            cx="100"
            cy="100"
            r="90"
            fill="none"
            stroke="currentColor"
            strokeDasharray="2 6"
          />
          <circle
            cx="100"
            cy="100"
            r="66"
            fill="none"
            stroke="currentColor"
            strokeDasharray="1 5"
          />
        </svg>
        <Eyebrow className="text-paper/70">Pricing</Eyebrow>
        <h2 className="mt-3 text-[30px] leading-[1.08] sm:text-[34px]">
          Free while we build
        </h2>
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
            className="inline-flex h-11 items-center rounded-[10px] px-4 text-[15px] text-paper hover:bg-white/10"
          >
            See planned tiers
          </Link>
        </div>
      </div>
    </section>
  );
}
