"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { searchIndex, type SearchEntry } from "@/lib/content/docs";

type Hit = { entry: SearchEntry; score: number; snippet: string };

// Score sections by where each query word matches; titles count most
function search(query: string): Hit[] {
  const words = query.toLowerCase().split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return [];
  const hits: Hit[] = [];
  for (const entry of searchIndex) {
    const title = entry.title.toLowerCase();
    const heading = entry.heading.toLowerCase();
    const text = entry.text.toLowerCase();
    let score = 0;
    let ok = true;
    for (const w of words) {
      const s =
        (title.includes(w) ? 6 : 0) +
        (heading.includes(w) ? 8 : 0) +
        (text.includes(w) ? 2 : 0);
      if (!s) {
        ok = false;
        break;
      }
      score += s;
    }
    if (!ok) continue;
    const at = text.indexOf(words[0]);
    const from = Math.max(0, at - 50);
    const snippet =
      at < 0
        ? entry.text.slice(0, 110)
        : `${from > 0 ? "…" : ""}${entry.text.slice(from, from + 130)}…`;
    hits.push({ entry, score, snippet });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, 8);
}

function Mark({ text, query }: Readonly<{ text: string; query: string }>) {
  const words = query.split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return <>{text}</>;
  const re = new RegExp(
    `(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
    "gi",
  );
  return (
    <>
      {text.split(re).map((p, i) =>
        i % 2 ? (
          <mark key={i} className="rounded-[3px] bg-tint-butter text-ink">
            {p}
          </mark>
        ) : (
          p
        ),
      )}
    </>
  );
}

export function DocsSearch({ className }: Readonly<{ className?: string }>) {
  const router = useRouter();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const hits = useMemo(() => search(q.trim()), [q]);

  // Slash or Cmd/Ctrl+K focuses the search
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const typing = /input|textarea|select/i.test(
        (e.target as HTMLElement)?.tagName ?? "",
      );
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);

  const go = (h: Hit) => {
    setOpen(false);
    setQ("");
    input.current?.blur();
    router.push(`/docs/${h.entry.slug}#${h.entry.anchor}`);
  };

  const showing = open && q.trim().length > 1;

  return (
    <div className={cn("relative", className)}>
      <label htmlFor={id} className="sr-only">
        Search the docs
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-faint"
        aria-hidden
      />
      <input
        ref={input}
        id={id}
        type="text"
        role="combobox"
        aria-expanded={showing}
        aria-controls={`${id}-list`}
        aria-activedescendant={showing && hits.length ? `${id}-${active}` : undefined}
        autoComplete="off"
        placeholder="Search docs"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => Math.min(a + 1, hits.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter" && hits[active]) {
            e.preventDefault();
            go(hits[active]);
          } else if (e.key === "Escape") {
            setOpen(false);
            input.current?.blur();
          }
        }}
        className="h-10 w-full rounded-[10px] border border-input bg-card pr-12 pl-9 text-[14px] text-ink outline-none placeholder:text-ink-faint focus:border-ink"
      />
      <kbd className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded-[6px] border border-border px-1.5 font-mono text-[11px] text-ink-faint sm:block">
        /
      </kbd>
      {showing && (
        <ul
          id={`${id}-list`}
          role="listbox"
          className="absolute inset-x-0 top-full z-30 mt-2 max-h-[420px] min-w-[300px] overflow-y-auto rounded-[14px] border border-border bg-card p-1.5 shadow-[0_12px_32px_rgb(18_18_18/0.12)]"
        >
          {hits.length === 0 && (
            <li className="px-3 py-4 text-[14px] text-ink-soft">
              No results for &ldquo;{q.trim()}&rdquo;. Try a shorter word.
            </li>
          )}
          {hits.map((h, i) => (
            <li
              key={`${h.entry.slug}#${h.entry.anchor}`}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                go(h);
              }}
              onMouseEnter={() => setActive(i)}
              className={cn(
                "cursor-pointer rounded-[10px] px-3 py-2.5",
                i === active && "bg-paper-deep",
              )}
            >
              <p className="flex items-center gap-2 text-[12px] text-ink-faint">
                {h.entry.group} · {h.entry.title}
                {i === active && (
                  <CornerDownLeft className="ml-auto size-3.5" aria-hidden />
                )}
              </p>
              <p className="mt-0.5 text-[14px] font-medium text-ink">
                <Mark text={h.entry.heading} query={q} />
              </p>
              <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-ink-soft">
                <Mark text={h.snippet} query={q} />
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
