import Link from "next/link";
import { cn } from "@/lib/utils";
import { cta } from "@/lib/site";
import type { SeatId } from "@/lib/seats";
import { btn, SeatTile } from "../ui";

const stack: SeatId[] = ["ceo", "cfo", "cto", "legal"];

export function FinalCta() {
  return (
    <section aria-labelledby="final-title" className="px-5 py-24 sm:py-32">
      <h2
        id="final-title"
        className="mx-auto max-w-[900px] text-center text-[40px] leading-[1.1] text-ink sm:text-[64px] sm:leading-[1.08]"
      >
        Put{" "}
        <span className="inline-flex translate-y-[-0.08em] -space-x-2 align-middle">
          {stack.map((s) => (
            <SeatTile
              key={s}
              seat={s}
              size="lg"
              className="ring-4 ring-paper"
            />
          ))}
        </span>{" "}
        seven advisors to work on{" "}
        <span className="inline-block rotate-[-2deg] rounded-xl bg-tint-butter px-3 align-middle">
          your idea
        </span>{" "}
        tonight
      </h2>
      <div className="mt-10 flex flex-wrap justify-center gap-2">
        <Link href={cta.getStarted.href} className={btn.dark}>
          Start free
        </Link>
        <Link href="/#demo" className={cn(btn.soft)}>
          Try the demo
        </Link>
      </div>
    </section>
  );
}
