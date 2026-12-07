import type { ReactNode } from "react";
import Link from "next/link";
import { Info } from "lucide-react";
import type { Block, Section } from "@/lib/content/types";

// Inline markup: **bold**, `code` and [label](href)
export function Inline({ text }: Readonly<{ text: string }>) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {parts.map((p, i): ReactNode => {
        if (p.startsWith("**"))
          return (
            <strong key={i} className="font-medium text-ink">
              {p.slice(2, -2)}
            </strong>
          );
        if (p.startsWith("`"))
          return (
            <code
              key={i}
              className="rounded-[6px] bg-paper-deep px-1.5 py-0.5 font-mono text-[0.9em] text-ink"
            >
              {p.slice(1, -1)}
            </code>
          );
        const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(p);
        if (link)
          return (
            <Link
              key={i}
              href={link[2]}
              className="text-ink underline decoration-ink/30 underline-offset-2 hover:decoration-ink"
            >
              {link[1]}
            </Link>
          );
        return p;
      })}
    </>
  );
}

function BlockView({ b }: Readonly<{ b: Block }>) {
  switch (b.t) {
    case "p":
      return (
        <p className="text-[16px] leading-[1.7] text-ink-soft">
          <Inline text={b.text} />
        </p>
      );
    case "h3":
      return <h3 className="mt-2 text-[17px] font-medium text-ink">{b.text}</h3>;
    case "ul":
      return (
        <ul className="grid list-disc gap-2 pl-5 text-[16px] leading-[1.65] text-ink-soft marker:text-ink-faint">
          {b.items.map((x) => (
            <li key={x}>
              <Inline text={x} />
            </li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className="grid list-decimal gap-2 pl-5 text-[16px] leading-[1.65] text-ink-soft marker:text-ink-faint">
          {b.items.map((x) => (
            <li key={x}>
              <Inline text={x} />
            </li>
          ))}
        </ol>
      );
    case "table":
      return (
        <div className="overflow-x-auto rounded-[14px] border border-border">
          <table className="w-full min-w-[480px] border-collapse text-left text-[15px]">
            <thead className="bg-paper text-ink">
              <tr>
                {b.head.map((h) => (
                  <th key={h} className="px-4 py-2.5 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r) => (
                <tr key={r[0]} className="border-t border-border align-top">
                  {r.map((c, i) => (
                    <td
                      key={i}
                      className={
                        i === 0 ? "px-4 py-2.5 text-ink" : "px-4 py-2.5 text-ink-soft"
                      }
                    >
                      <Inline text={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "note":
      return (
        <aside className="flex gap-3 rounded-[14px] border border-border bg-paper p-4 text-[15px] leading-[1.6] text-ink-soft">
          <Info className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden />
          <p>
            {b.title && <strong className="font-medium text-ink">{b.title} </strong>}
            <Inline text={b.text} />
          </p>
        </aside>
      );
  }
}

export function Sections({
  sections,
  numbered,
}: Readonly<{ sections: Section[]; numbered?: boolean }>) {
  return (
    <div className="grid gap-12">
      {sections.map((s, i) => (
        <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-24">
          <h2 id={`${s.id}-h`} className="text-[24px] leading-tight font-semibold tracking-[-0.015em] text-ink">
            {numbered ? `${i + 1}. ` : ""}
            {s.heading}
          </h2>
          <div className="mt-4 grid gap-4">
            {s.blocks.map((b, j) => (
              <BlockView key={j} b={b} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
