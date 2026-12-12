import type { ReactNode } from "react";
import { FileText, Search } from "lucide-react";
import { SeatTile } from "../ui";

const pillars: {
  id: string;
  title: string;
  text: string;
  chip: ReactNode;
}[] = [
  {
    id: "review",
    title: "Review",
    text: "Each seat reads your proposal alone and writes its own findings",
    chip: (
      <span className="flex items-center gap-2">
        <FileText className="size-4 text-ink-soft" strokeWidth={1.5} />
        Afterword pitch v1.pdf · 9 pages
      </span>
    ),
  },
  {
    id: "debate",
    title: "Debate",
    text: "Seats challenge each other, and you can jump in with an @mention",
    chip: (
      <span className="flex items-center gap-2">
        <SeatTile seat="cto" size="xs" />
        <span>
          <b className="font-medium text-seat-cfo">@CFO</b> cap it at 20 hours
        </span>
      </span>
    ),
  },
  {
    id: "report",
    title: "Report",
    text: "A Go, Revise or Kill vote with scores, risks and next steps",
    chip: (
      <span className="flex w-full items-center gap-2">
        Overall
        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-border">
          <span className="block h-full w-[58%] rounded-full bg-signal" />
        </span>
        <span className="tabular font-mono">58</span>
      </span>
    ),
  },
  {
    id: "diary",
    title: "Diary",
    text: "Every version saved, every promise checked at the next meeting",
    chip: (
      <span className="flex items-center gap-2">
        <Search className="size-4 text-ink-soft" strokeWidth={1.5} />
        v1 54 → v3 71 · sample
      </span>
    ),
  },
];

export function Pillars() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="pillars-title"
      className="mx-auto w-full max-w-[1240px] px-5 py-16 sm:py-24"
    >
      <h2 id="pillars-title" className="home-h2 max-w-[640px] text-ink">
        One board that sees every angle of your idea
      </h2>
      <ol className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {pillars.map((p, i) => (
          <li
            key={p.id}
            className="flex flex-col rounded-[16px] border border-border bg-card p-2"
          >
            <div className="grid h-[148px] place-items-center rounded-[8px] bg-paper-deep px-3">
              <div className="w-full max-w-[230px] rounded-[8px] border border-border bg-card px-3 py-2.5 text-[13px] text-ink">
                {p.chip}
              </div>
            </div>
            <div className="px-3 pt-4 pb-3">
              <h3 className="flex items-baseline gap-2 text-[20px] text-ink">
                <span className="font-mono text-[12px] text-ink-faint">
                  0{i + 1}
                </span>
                {p.title}
              </h3>
              <p className="mt-1.5 text-[15px] leading-snug text-ink-soft">
                {p.text}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
