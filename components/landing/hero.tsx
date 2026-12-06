import Link from "next/link";
import { cn } from "@/lib/utils";
import { BoardPreview } from "./board-preview";
import { btn } from "./ui";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="mx-auto w-full max-w-[1240px] px-5 pt-10 pb-16 sm:pt-14 lg:pb-24"
    >
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
        <h1
          id="hero-title"
          className="text-[46px] leading-[0.96] tracking-[-0.04em] text-ink sm:text-[72px] lg:col-span-7 lg:text-[88px]"
        >
          Every founder deserves a board<span className="text-signal">.</span>
        </h1>
        <div className="lg:col-span-5 lg:pb-2">
          <p className="max-w-[440px] text-[18px] leading-[1.45] text-ink-soft">
            Pitch your idea to seven AI board members. They argue about it, vote
            on it, and remember what you promised next time.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-3">
            <Link href="/signup" className={cn(btn.dark, "h-12 px-5")}>
              Hold a board meeting
            </Link>
            <Link href="#demo" className={cn(btn.soft, "h-12 px-5")}>
              Watch a sample meeting
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-12 lg:mt-14">
        <BoardPreview />
      </div>
    </section>
  );
}
