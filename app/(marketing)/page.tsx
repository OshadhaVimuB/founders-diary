import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { AuthCallback } from "@/components/auth/auth-callback";
import { absolute } from "@/lib/seo";
import { site } from "@/lib/site";
import { Hero } from "@/components/landing/hero";
import { ProductIndex } from "@/components/landing/product-index";
import { Catches } from "@/components/landing/sections/catches";
import { FinalCta } from "@/components/landing/sections/final-cta";
import { FounderCards } from "@/components/landing/sections/founder-cards";
import { IdeaMarquee } from "@/components/landing/sections/idea-marquee";
import { LiveDemo } from "@/components/landing/sections/live-demo";
import { Pillars } from "@/components/landing/sections/pillars";
import {
  DiarySection,
  MeetingSection,
  ReportSection,
} from "@/components/landing/sections/products";
import { TwoUp } from "@/components/landing/sections/two-up";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": absolute("/#org"),
    name: site.name,
    url: absolute("/"),
    logo: absolute("/icon.svg"),
    email: site.email,
    contactPoint: {
      "@type": "ContactPoint",
      email: site.email,
      contactType: "customer support",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: absolute("/"),
    publisher: { "@id": absolute("/#org") },
  },
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: site.name,
    description: site.description,
    url: absolute("/"),
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@id": absolute("/#org") },
  },
];

const productItems = [
  { id: "meeting", label: "Board meeting" },
  { id: "report", label: "Board report" },
  { id: "diary", label: "Founder diary" },
  { id: "founder-card", label: "Founder Card" },
];

export default function HomePage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <AuthCallback />
      <Hero />
      <IdeaMarquee />
      <Catches />
      <Pillars />
      <ProductIndex items={productItems} />
      <MeetingSection />
      <ReportSection />
      <DiarySection />
      <FounderCards />
      <LiveDemo />
      <TwoUp />
      <FinalCta />
    </>
  );
}
