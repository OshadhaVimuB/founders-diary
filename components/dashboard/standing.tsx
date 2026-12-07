"use client";

import { cn } from "@/lib/utils";
import { Panel } from "@/components/app/page";
import { DIMENSIONS, dimensionLabel } from "@/lib/scoring";
import type { Hero } from "@/lib/diary/summary";
import { useEntered } from "./motion";

// Latest dimension scores with the change since the last version
export function Standing({ hero }: Readonly<{ hero: Hero }>) {
  const on = useEntered();
  const entries = DIMENSIONS.map((d) => ({
    d,
    v: hero.dims[d],
    delta: hero.prevDims ? hero.dims[d] - hero.prevDims[d] : null,
  }));
  const low = entries.reduce((a, b) => (b.v < a.v ? b : a)).d;
  const high = entries.reduce((a, b) => (b.v > a.v ? b : a)).d;
  return (
    <Panel title="Where you stand" className="h-full">
      <ul className="grid gap-3.5">
        {entries.map(({ d, v, delta }, i) => (
          <li key={d}>
            <div className="flex items-baseline justify-between gap-3 text-[14px]">
              <span className="text-ink">
                {dimensionLabel[d]}
                {d === low && (
                  <span className="ml-2 text-[12px] text-vote-kill">
                    Weakest
                  </span>
                )}
                {d === high && (
                  <span className="ml-2 text-[12px] text-vote-go">
                    Strongest
                  </span>
                )}
              </span>
              <span className="tabular flex items-baseline gap-2 text-ink">
                {delta != null && delta !== 0 && (
                  <span
                    className={cn(
                      "text-[12px]",
                      delta > 0 ? "text-vote-go" : "text-vote-kill",
                    )}
                  >
                    {delta > 0 ? "+" : ""}
                    {delta}
                  </span>
                )}
                {v}
              </span>
            </div>
            <div
              className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper-deep"
              aria-hidden
            >
              <div
                className="h-full rounded-full bg-signal"
                style={{
                  width: on ? `${v}%` : "0%",
                  transition: `width 0.9s cubic-bezier(0.22,1,0.36,1) ${i * 70}ms`,
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
