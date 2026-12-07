"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import type { Evidence, Section } from "@/lib/meetings/report";

export type Active = { lineId: string; quote: string } | null;

const place = (id: string) => id.replace(/^s(\d+)\.l(\d+)$/, "§$1 line $2");

// Cited source for a finding, or a label that it is general knowledge
export function EvidenceChip({
  evidence,
  active,
  onPick,
}: Readonly<{
  evidence?: Evidence | null;
  active: Active;
  onPick: (a: Active) => void;
}>) {
  if (!evidence?.verified)
    return (
      <span
        title={
          evidence
            ? "The cited line could not be matched, so this is treated as general knowledge"
            : "Not tied to a line in your proposal"
        }
        className="rounded-md bg-paper-deep px-1.5 py-0.5 text-[12px] text-ink-soft"
      >
        General knowledge
      </span>
    );
  const on = active?.lineId === evidence.lineId && active.quote === evidence.quote;
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() =>
        onPick(on ? null : { lineId: evidence.lineId, quote: evidence.quote })
      }
      className={cn(
        "rounded-md px-1.5 py-0.5 text-[12px] transition-colors",
        on
          ? "bg-ink text-paper"
          : "bg-tint-mint text-vote-go hover:bg-tint-mint/70",
      )}
    >
      Cited · {place(evidence.lineId)}
    </button>
  );
}

function Quoted({ text, quote }: Readonly<{ text: string; quote: string }>) {
  const at = quote ? text.toLowerCase().indexOf(quote.toLowerCase()) : -1;
  if (at < 0) return <mark className="bg-transparent text-inherit">{text}</mark>;
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-[3px] bg-signal/30 text-inherit">
        {text.slice(at, at + quote.length)}
      </mark>
      {text.slice(at + quote.length)}
    </>
  );
}

// The proposal as numbered lines; the cited line is highlighted
export function ProposalPanel({
  sections,
  fallback,
  active,
}: Readonly<{ sections: Section[]; fallback: string; active: Active }>) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active) return;
    const el = box.current?.querySelector<HTMLElement>(
      `[data-line="${CSS.escape(active.lineId)}"]`,
    );
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  }, [active]);

  return (
    <div
      ref={box}
      className="max-h-[70dvh] overflow-y-auto pr-1 text-[14px] leading-relaxed text-ink"
    >
      {sections.length === 0 ? (
        <p className="whitespace-pre-wrap">{fallback || "No proposal text."}</p>
      ) : (
        sections.map((s) => (
          <section key={s.id} className="mb-4 last:mb-0">
            <h3 className="mb-1.5 text-[13px] font-medium text-ink-soft">
              {s.heading}
            </h3>
            {s.lines.map((l) => {
              const on = active?.lineId === l.id;
              return (
                <p
                  key={l.id}
                  data-line={l.id}
                  className={cn(
                    "-mx-2 rounded-[8px] px-2 py-1 transition-colors",
                    on && "bg-tint-butter ring-1 ring-ink/15",
                  )}
                >
                  {on ? <Quoted text={l.text} quote={active.quote} /> : l.text}
                </p>
              );
            })}
          </section>
        ))
      )}
    </div>
  );
}
