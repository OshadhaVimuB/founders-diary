"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

// Floating left index of the product sections, shown while they are on screen
export function ProductIndex({
  items,
}: {
  items: { id: string; label: string }[];
}) {
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const els = items
      .map((it) => document.getElementById(it.id))
      .filter((e): e is HTMLElement => e !== null);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const i = els.indexOf(e.target as HTMLElement);
          if (e.isIntersecting) setActive(i);
          else setActive((a) => (a === i ? -1 : a));
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav
      aria-label="Product sections"
      className={cn(
        "fixed top-1/2 left-4 z-40 hidden -translate-y-1/2 transition-opacity duration-300 2xl:block",
        active < 0 && "pointer-events-none opacity-0",
      )}
    >
      <ul className="flex flex-col items-start gap-2">
        {items.map((it, i) => {
          const on = i === active;
          return (
            <li key={it.id}>
              <a
                href={`#${it.id}`}
                aria-current={on ? "true" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-full transition-[padding,background-color,box-shadow] duration-300",
                  on && "border border-border bg-card py-1.5 pr-3 pl-1.5",
                )}
              >
                <span
                  className={cn(
                    "size-2.5 rounded-full",
                    on ? "bg-signal" : "bg-ink/25",
                  )}
                />
                <span className={cn("text-[13px] text-ink", !on && "sr-only")}>
                  {it.label}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
