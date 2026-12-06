"use client";

import { useState, type ComponentType, type ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { btn, SectionIntro } from "./ui";

export type ProductTab = {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  panel: ReactNode;
};

export function ProductSection({
  id,
  eyebrow,
  title,
  text,
  aside,
  tabs,
  cta,
  tint,
  below,
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  text?: string;
  aside?: ReactNode;
  tabs: ProductTab[];
  cta: { label: string; href: string };
  tint: string;
  below?: ReactNode;
}) {
  const [active, setActive] = useState(0);

  return (
    <section
      id={id}
      data-product-section
      data-label={eyebrow}
      aria-labelledby={`${id}-title`}
      className="mx-auto w-full max-w-[1120px] px-5 py-16 sm:py-20"
    >
      <SectionIntro
        id={`${id}-title`}
        eyebrow={eyebrow}
        title={title}
        text={text}
        aside={aside}
      />

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-paper-deep/70 p-1.5">
        <div
          role="tablist"
          aria-label={`${eyebrow} views`}
          className="flex flex-wrap gap-1"
        >
          {tabs.map((t, i) => {
            const on = i === active;
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                id={`${id}-tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls={`${id}-panel`}
                onClick={() => setActive(i)}
                className={cn(
                  "flex h-10 items-center gap-2 rounded-[10px] px-3 text-[15px] transition-[background-color,box-shadow,color] duration-200",
                  on
                    ? "bg-white text-ink shadow-[0_1px_3px_rgb(18_18_18/0.1)]"
                    : "text-ink-soft hover:text-ink",
                )}
              >
                <Icon className="size-[18px]" />
                <span className={cn(!on && "sr-only sm:not-sr-only")}>
                  {t.label}
                </span>
              </button>
            );
          })}
        </div>
        <Link href={cta.href} className={btn.dark}>
          {cta.label}
        </Link>
      </div>

      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${tabs[active].id}`}
        className="grain relative mt-3 grid min-h-[460px] place-items-center overflow-hidden rounded-[24px] p-5 sm:min-h-[520px] sm:p-10"
        style={{ background: tint }}
      >
        <div
          aria-hidden
          className="motion-loop absolute -top-20 -left-10 size-[360px] rounded-full bg-white/40 blur-3xl"
          style={{ animation: "drift-b 12000ms ease-in-out infinite" }}
        />
        {tabs.map((t, i) => (
          <div
            key={t.id}
            aria-hidden={i !== active}
            inert={i !== active}
            className={cn(
              "relative w-full max-w-[520px] transition-[opacity,translate] duration-300 ease-out [grid-area:1/1]",
              i === active
                ? "translate-y-0 opacity-100"
                : "translate-y-2 opacity-0",
            )}
          >
            {t.panel}
          </div>
        ))}
      </div>
      {below}
    </section>
  );
}
