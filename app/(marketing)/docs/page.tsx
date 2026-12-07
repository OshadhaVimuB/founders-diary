import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { docGroups } from "@/lib/content/docs";
import { btn } from "@/components/landing/ui";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Docs",
  description:
    "Learn how Founders Diary works: your first board meeting, the seats, scoring, reports, the diary and more.",
  path: "/docs",
});

export default function DocsHome() {
  return (
    <div className="max-w-[760px]">
      <h1 className="home-h2 text-ink">Docs</h1>
      <p className="mt-4 text-[18px] leading-[1.5] text-ink-soft">
        Everything about holding board meetings, reading reports and keeping
        your diary. New here? Start with the quickstart.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/docs/quickstart" className={cn(btn.dark)}>
          Quickstart <ArrowRight className="size-4" aria-hidden />
        </Link>
        <Link href="/docs/introduction" className={cn(btn.soft)}>
          What is Founders Diary
        </Link>
      </div>
      <div className="mt-14 grid gap-12">
        {docGroups.map((g) => (
          <section key={g.title} aria-labelledby={g.title.replace(/\s/g, "-")}>
            <h2
              id={g.title.replace(/\s/g, "-")}
              className="text-[14px] text-ink-faint"
            >
              {g.title}
            </h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {g.items.map((d) => (
                <li key={d.slug}>
                  <Link
                    href={`/docs/${d.slug}`}
                    className="block h-full rounded-[16px] border border-border bg-card p-5 transition-colors hover:border-ink/30"
                  >
                    <p className="text-[16px] font-medium text-ink">
                      {d.title}
                    </p>
                    <p className="mt-1.5 text-[14px] leading-snug text-ink-soft">
                      {d.summary}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
