const ideas = [
  "AI meeting notes app",
  "B2B invoicing tool",
  "Price rise for a café",
  "Climbing gym franchise",
  "AI tutoring for GCSEs",
  "Second-hand bike shop",
  "Hackathon entry",
  "Internal analytics rollout",
  "Pet insurance app",
  "Pop-up bakery",
  "Freelancer marketplace",
  "New pricing tier",
  "Accelerator application",
  "Language exchange app",
  "Solar panel leasing",
  "Product team proposal",
];

export function IdeaMarquee() {
  return (
    <section
      aria-labelledby="ideas-title"
      className="mx-auto w-full max-w-[1240px] px-5 py-12 sm:py-16"
    >
      <h2 id="ideas-title" className="text-center text-[15px] text-ink-soft">
        Sample ideas founders bring to the board
      </h2>
      <ul className="mt-5 flex flex-wrap justify-center gap-x-2 gap-y-2">
        {ideas.map((t) => (
          <li
            key={t}
            className="rounded-lg border border-border px-3 py-1.5 text-[15px] text-ink"
          >
            {t}
          </li>
        ))}
      </ul>
    </section>
  );
}
