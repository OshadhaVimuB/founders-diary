import { refDocs } from "./docs-ref";
import { startDocs } from "./docs-start";
import { useDocs } from "./docs-use";
import type { Doc } from "./types";

export const docs: Doc[] = [...startDocs, ...useDocs, ...refDocs];

export const docGroups = ["Getting started", "Using the product", "Reference"]
  .map((g) => ({ title: g, items: docs.filter((d) => d.group === g) }));

export const docBySlug = (slug: string) => docs.find((d) => d.slug === slug);

// Previous and next page in reading order
export function neighbours(slug: string) {
  const i = docs.findIndex((d) => d.slug === slug);
  return { prev: docs[i - 1] ?? null, next: docs[i + 1] ?? null };
}

// Plain text of a doc, used by search
const strip = (s: string) => s.replace(/\*\*|`|\[([^\]]+)\]\([^)]+\)/g, "$1");

export type SearchEntry = {
  slug: string;
  title: string;
  group: string;
  heading: string;
  anchor: string;
  text: string;
};

export const searchIndex: SearchEntry[] = docs.flatMap((d) =>
  d.sections.map((s) => ({
    slug: d.slug,
    title: d.title,
    group: d.group,
    heading: s.heading,
    anchor: s.id,
    text: strip(
      s.blocks
        .map((b) =>
          b.t === "ul" || b.t === "ol"
            ? b.items.join(" ")
            : b.t === "table"
              ? [...b.head, ...b.rows.flat()].join(" ")
              : b.text,
        )
        .join(" "),
    ),
  })),
);
