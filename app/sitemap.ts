import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { docs } from "@/lib/content/docs";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/pricing",
    "/about",
    "/contact",
    "/changelog",
    "/security",
    "/privacy",
    "/terms",
    "/cookies",
    "/docs",
    ...docs.map((d) => `/docs/${d.slug}`),
  ];
  return paths.map((path) => ({
    url: `${site.url}${path}`,
  }));
}
