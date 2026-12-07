import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { docBySlug, docs, neighbours } from "@/lib/content/docs";
import { Sections } from "@/components/content/blocks";
import { site } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { docFaqs, docJsonLd, faqJsonLd } from "@/lib/structured-data";

export function generateStaticParams() {
  return docs.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/docs/[slug]">): Promise<Metadata> {
  const doc = docBySlug((await params).slug);
  if (!doc) return {};
  return pageMetadata({
    title: `${doc.title} · Docs`,
    description: doc.summary,
    path: `/docs/${doc.slug}`,
    type: "article",
  });
}

export default async function DocPage({ params }: PageProps<"/docs/[slug]">) {
  const { slug } = await params;
  const doc = docBySlug(slug);
  if (!doc) notFound();
  const { prev, next } = neighbours(slug);

  return (
    <div className="grid gap-12 xl:grid-cols-[minmax(0,720px)_200px]">
      <article className="min-w-0">
        <JsonLd data={docJsonLd(doc)} />
        {doc.slug === "faq" && <JsonLd data={faqJsonLd(docFaqs(doc))} />}
        <p className="text-[14px] text-ink-faint">{doc.group}</p>
        <h1 className="home-h2 mt-2 text-ink">{doc.title}</h1>
        <p className="mt-4 text-[18px] leading-[1.5] text-ink-soft">
          {doc.summary}
        </p>
        <div className="mt-12">
          <Sections sections={doc.sections} />
        </div>
        <nav
          aria-label="Pages"
          className="mt-16 grid gap-3 border-t border-border pt-6 sm:grid-cols-2"
        >
          {prev ? (
            <Link
              href={`/docs/${prev.slug}`}
              className="rounded-[14px] border border-border p-4 hover:border-ink/30"
            >
              <span className="flex items-center gap-1.5 text-[13px] text-ink-faint">
                <ArrowLeft className="size-3.5" aria-hidden /> Previous
              </span>
              <span className="mt-1 block text-[15px] font-medium text-ink">
                {prev.title}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              href={`/docs/${next.slug}`}
              className="rounded-[14px] border border-border p-4 text-right hover:border-ink/30"
            >
              <span className="flex items-center justify-end gap-1.5 text-[13px] text-ink-faint">
                Next <ArrowRight className="size-3.5" aria-hidden />
              </span>
              <span className="mt-1 block text-[15px] font-medium text-ink">
                {next.title}
              </span>
            </Link>
          )}
        </nav>
        <p className="mt-8 text-[14px] text-ink-faint">
          Something missing or wrong?{" "}
          <Link
            href="/contact"
            className="underline underline-offset-2 hover:text-ink"
          >
            Tell us
          </Link>
          . {site.disclaimer}
        </p>
      </article>
      <nav aria-label="On this page" className="hidden xl:block">
        <p className="text-[13px] text-ink-faint">On this page</p>
        <ul className="sticky top-24 mt-3 grid gap-1 text-[14px]">
          {doc.sections.map((s) => (
            <li key={s.id}>
              <Link
                href={`#${s.id}`}
                className="block rounded-lg px-2 py-1 text-ink-soft hover:bg-paper-deep hover:text-ink"
              >
                {s.heading}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
