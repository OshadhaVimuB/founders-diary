import type { Doc } from "@/lib/content/types";
import { absolute } from "@/lib/seo";
import { site } from "@/lib/site";

// Strips inline markdown links and bold so answers read as plain text
const plain = (text: string) =>
  text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1");

export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: plain(a) },
    })),
  };
}

// Pairs each h3 in a doc with the paragraph that follows it
export function docFaqs(doc: Doc) {
  const out: { q: string; a: string }[] = [];
  for (const section of doc.sections) {
    section.blocks.forEach((b, i) => {
      const next = section.blocks[i + 1];
      if (b.t === "h3" && next?.t === "p")
        out.push({ q: b.text, a: next.text });
    });
  }
  return out;
}

export function docJsonLd(doc: Doc) {
  const url = absolute(`/docs/${doc.slug}`);
  return [
    {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: doc.title,
      description: doc.summary,
      url,
      articleSection: doc.group,
      publisher: {
        "@type": "Organization",
        name: site.name,
        url: absolute("/"),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absolute("/") },
        {
          "@type": "ListItem",
          position: 2,
          name: "Docs",
          item: absolute("/docs"),
        },
        { "@type": "ListItem", position: 3, name: doc.title, item: url },
      ],
    },
  ];
}
