"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const dotColors = [
  "linear-gradient(135deg,#ece7ff,#c9b8ff)",
  "linear-gradient(135deg,#fde1ea,#ffb3c8)",
  "linear-gradient(135deg,#dcf2e3,#8fd6a8)",
  "linear-gradient(135deg,#ffe4d4,#ffb08a)",
];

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
                  on &&
                    "bg-white py-1.5 pr-3 pl-1.5 shadow-[0_4px_14px_rgb(18_18_18/0.1)]",
                )}
              >
                <span
                  className="size-5 rounded-full"
                  style={{ background: dotColors[i % dotColors.length] }}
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
