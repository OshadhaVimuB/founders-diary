import { cn } from "@/lib/utils";

const rowA = [
  "Campus laundry pickup",
  "B2B invoicing tool",
  "Price rise for a café",
  "Climbing gym franchise",
  "AI tutoring for GCSEs",
  "Second-hand bike shop",
  "Hackathon entry",
  "Internal analytics rollout",
];
const rowB = [
  "Pet insurance app",
  "Pop-up bakery",
  "Freelancer marketplace",
  "New pricing tier",
  "Accelerator application",
  "Language exchange app",
  "Solar panel leasing",
  "Product team proposal",
];

function Row({ items, dir }: { items: string[]; dir: "left" | "right" }) {
  return (
    <div className="mask-fade-x flex overflow-hidden">
      <ul
        className="motion-loop flex shrink-0 gap-3 pr-3"
        style={{
          animation: `marquee-${dir} 40000ms linear infinite`,
        }}
      >
        {[...items, ...items].map((t, i) => (
          <li
            key={i}
            aria-hidden={i >= items.length}
            className={cn(
              "rounded-full border border-border bg-white px-4 py-2 text-[15px] whitespace-nowrap text-ink",
            )}
          >
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function IdeaMarquee() {
  return (
    <section aria-labelledby="ideas-title" className="py-16">
      <h2
        id="ideas-title"
        className="eyebrow px-5 text-center tracking-[0.04em] text-ink-soft"
      >
        Sample ideas founders bring to the board
      </h2>
      <div className="mt-8 flex flex-col gap-3">
        <Row items={rowA} dir="left" />
        <Row items={rowB} dir="right" />
      </div>
    </section>
  );
}
