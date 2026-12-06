import type { Metadata } from "next";
import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { site } from "@/lib/site";
import { compareColumns, compareRows, faqs, tiers } from "@/lib/marketing";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FinalCta } from "@/components/landing/sections/final-cta";
import { btn, Eyebrow } from "@/components/landing/ui";

export const metadata: Metadata = {
  title: "Pricing · Founders Diary",
  description:
    "Founders Diary is free during beta. See the plans we intend to offer.",
};

const tierTints = [
  "bg-white",
  "bg-tint-lilac",
  "bg-tint-mint",
  "bg-tint-butter",
];

function Value({ v }: { v: string }) {
  if (v === "Yes")
    return (
      <span className="inline-flex items-center gap-1.5 text-ink">
        <Check className="size-4 text-vote-go" aria-hidden />
        Yes
      </span>
    );
  if (v === "No")
    return (
      <span className="inline-flex items-center gap-1.5 text-ink-faint">
        <Minus className="size-4" aria-hidden />
        No
      </span>
    );
  return <span className="text-ink-soft">{v}</span>;
}

export default function PricingPage() {
  return (
    <>
      <section
        aria-labelledby="pricing-title"
        className="relative overflow-hidden px-5 pt-16 pb-16 sm:pt-24"
      >
        <div
          aria-hidden
          className="absolute top-0 left-1/2 size-[640px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,#ffd9c2_0%,#f1dcff_40%,transparent_70%)] opacity-70 blur-2xl"
        />
        <div className="relative mx-auto max-w-[720px] text-center">
          <Eyebrow>Pricing</Eyebrow>
          <h1
            id="pricing-title"
            className="mt-4 text-[42px] leading-[1] tracking-[-0.05em] text-ink sm:text-[64px]"
          >
            Free during beta.
            <br />
            Plans to follow.
          </h1>
          <p className="mx-auto mt-5 max-w-[480px] text-[17px] leading-[1.45] text-ink-soft">
            Every feature that exists today is free while we build. These are
            the plans we intend to offer. Prices are not set yet.
          </p>
        </div>

        <ul className="relative mx-auto mt-14 grid max-w-[1120px] gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {tiers.map((t, i) => (
            <li
              key={t.name}
              className={cn("flex flex-col rounded-[20px] p-2", tierTints[i])}
            >
              <div className="rounded-[14px] bg-white p-5 shadow-card">
                <div className="flex items-center justify-between">
                  <h2 className="text-[24px] tracking-[-0.03em] text-ink">
                    {t.name}
                  </h2>
                  <span
                    className={cn(
                      "rounded-md px-2 py-0.5 font-mono text-[10px] uppercase",
                      i === 0 ? "bg-ink text-paper" : "bg-paper text-ink-soft",
                    )}
                  >
                    {t.note}
                  </span>
                </div>
                <p className="mt-1 text-[14px] text-ink-soft">{t.blurb}</p>
                <Link
                  href="/signup"
                  className={cn(i === 0 ? btn.dark : btn.soft, "mt-6 w-full")}
                >
                  {t.cta}
                </Link>
              </div>
              <div className="flex-1 px-3 pt-5 pb-3">
                <p className="text-[12px] text-ink-soft">{t.includesLabel}</p>
                {t.groups.map((g) => (
                  <div key={g.title} className="mt-4">
                    <h3 className="eyebrow text-ink-soft">{g.title}</h3>
                    <ul className="mt-2 flex flex-col gap-1.5">
                      {g.items.map((it) => (
                        <li
                          key={it}
                          className="flex items-start gap-2 text-[14px] text-ink"
                        >
                          <Check
                            className="mt-0.5 size-3.5 shrink-0"
                            aria-hidden
                          />
                          {it}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ul>
        <p className="relative mx-auto mt-6 max-w-[1120px] text-[13px] text-ink-soft">
          {site.disclaimer}
        </p>
      </section>

      <section
        id="compare"
        aria-labelledby="compare-title"
        className="mx-auto w-full max-w-[1120px] px-5 py-16 sm:py-20"
      >
        <Eyebrow>Compare</Eyebrow>
        <h2
          id="compare-title"
          className="mt-3 text-[36px] leading-[1.04] text-ink sm:text-[48px]"
        >
          How the board compares
        </h2>
        <div className="mt-10 overflow-x-auto rounded-[20px] bg-white">
          <table className="w-full min-w-[720px] text-left text-[15px]">
            <caption className="sr-only">
              Founders Diary compared with other sources of feedback
            </caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="p-5">
                  <span className="sr-only">Feature</span>
                </th>
                {compareColumns.map((c, i) => (
                  <th
                    key={c}
                    scope="col"
                    className={cn(
                      "p-5 font-normal text-ink-soft",
                      i === compareColumns.length - 1 && "bg-ink text-paper",
                    )}
                  >
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {compareRows.map((r) => (
                <tr
                  key={r.label}
                  className="border-b border-border last:border-0"
                >
                  <th scope="row" className="p-5 font-normal text-ink">
                    {r.label}
                  </th>
                  {r.values.map((v, i) => (
                    <td
                      key={compareColumns[i]}
                      className={cn(
                        "p-5",
                        i === r.values.length - 1 && "bg-tint-lilac/60",
                      )}
                    >
                      <Value v={v} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section
        id="faq"
        aria-labelledby="faq-title"
        className="mx-auto grid w-full max-w-[1120px] gap-10 px-5 py-16 sm:py-20 lg:grid-cols-[1fr_1.4fr]"
      >
        <div>
          <Eyebrow>FAQ</Eyebrow>
          <h2
            id="faq-title"
            className="mt-3 text-[36px] leading-[1.04] text-ink sm:text-[48px]"
          >
            Questions founders ask
          </h2>
        </div>
        <Accordion
          type="single"
          collapsible
          className="rounded-[20px] bg-white px-6"
        >
          {faqs.map((f) => (
            <AccordionItem
              key={f.q}
              value={f.q}
              className="border-border last:border-0"
            >
              <AccordionTrigger className="py-5 text-[17px] font-normal text-ink hover:no-underline">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="pb-5 text-[15px] leading-relaxed text-ink-soft">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <FinalCta />
    </>
  );
}
