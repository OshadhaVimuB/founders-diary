import Link from "next/link";
import { Sections } from "./blocks";
import type { Section } from "@/lib/content/types";

// Long-form marketing page: title, intro, sticky contents, sections
export function ProsePage({
  title,
  intro,
  meta,
  sections,
  numbered,
}: Readonly<{
  title: string;
  intro: string;
  meta?: string;
  sections: Section[];
  numbered?: boolean;
}>) {
  return (
    <div className="px-5 pt-14 pb-24 sm:pt-20">
      <div className="mx-auto max-w-[1040px]">
        <header className="max-w-[720px]">
          <h1 className="home-h2 text-ink">{title}</h1>
          <p className="mt-4 text-[18px] leading-[1.5] text-ink-soft">{intro}</p>
          {meta && <p className="mt-3 text-[14px] text-ink-faint">{meta}</p>}
        </header>
        <div className="mt-12 grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)]">
          <nav aria-label="On this page" className="hidden lg:block">
            <ul className="sticky top-24 grid gap-1 text-[14px]">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <Link
                    href={`#${s.id}`}
                    className="block rounded-lg px-2.5 py-1.5 text-ink-soft hover:bg-paper-deep hover:text-ink"
                  >
                    {numbered ? `${i + 1}. ` : ""}
                    {s.heading}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="max-w-[720px]">
            <Sections sections={sections} numbered={numbered} />
          </div>
        </div>
      </div>
    </div>
  );
}
