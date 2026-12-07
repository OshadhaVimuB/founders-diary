import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { docs } from "@/lib/content/docs";

type Entry = MetadataRoute.Sitemap[number];

const legalDate = new Date(site.legalUpdated);

const pages: (Omit<Entry, "url"> & { path: string })[] = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  { path: "/pricing", changeFrequency: "monthly", priority: 0.8 },
  { path: "/docs", changeFrequency: "weekly", priority: 0.8 },
  { path: "/about", changeFrequency: "monthly", priority: 0.5 },
  { path: "/changelog", changeFrequency: "weekly", priority: 0.5 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.4 },
  {
    path: "/security",
    changeFrequency: "yearly",
    priority: 0.4,
    lastModified: legalDate,
  },
  {
    path: "/privacy",
    changeFrequency: "yearly",
    priority: 0.3,
    lastModified: legalDate,
  },
  {
    path: "/terms",
    changeFrequency: "yearly",
    priority: 0.3,
    lastModified: legalDate,
  },
  {
    path: "/cookies",
    changeFrequency: "yearly",
    priority: 0.3,
    lastModified: legalDate,
  },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const docPages = docs.map((d) => ({
    path: `/docs/${d.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
    lastModified: d.updated ? new Date(d.updated) : undefined,
  }));
  return [...pages, ...docPages].map(({ path, ...rest }) => ({
    url: `${site.url}${path}`,
    ...rest,
  }));
}
