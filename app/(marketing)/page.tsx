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

const productItems = [
  { id: "meeting", label: "Board meeting" },
  { id: "report", label: "Board report" },
  { id: "diary", label: "Founder diary" },
  { id: "founder-card", label: "Founder Card" },
];

export default function HomePage() {
  return (
    <>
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
