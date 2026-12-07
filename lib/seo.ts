import type { Metadata } from "next";
import { site } from "@/lib/site";

type PageSeo = {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
};

// Title, description, canonical and social tags for one public page
export function pageMetadata({
  title,
  description,
  path,
  type = "website",
}: PageSeo): Metadata {
  const social = `${title} · ${site.name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: social,
      description,
      url: path,
      type,
      siteName: site.name,
      locale: "en_US",
    },
    twitter: { card: "summary_large_image", title: social, description },
  };
}

// Absolute URL for JSON-LD
export const absolute = (path: string) =>
  `${site.url}${path === "/" ? "" : path}`;

// Signed-in and auth pages stay out of search
export const noIndex: Metadata["robots"] = { index: false, follow: false };

export const privatePaths = [
  "/dashboard",
  "/board",
  "/card",
  "/entries",
  "/meeting",
  "/report",
  "/profile",
  "/settings",
  "/onboarding",
  "/login",
  "/signup",
];
