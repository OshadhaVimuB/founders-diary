import type { ReactNode } from "react";
import { FileText, Search } from "lucide-react";
import { SeatTile } from "../ui";

const pillars: {
  id: string;
  title: string;
  text: string;
  tint: string;
  chip: ReactNode;
}[] = [
  {
    id: "review",
    title: "Review",
    text: "Each seat reads your proposal alone and writes its own findings",
    tint: "linear-gradient(150deg, #ece7ff, #fde1ea 60%, #dcecfd)",
    chip: (
      <span className="flex items-center gap-2">
        <FileText className="size-4 text-ink-soft" />
        Afterword pitch v1.pdf · 9 pages
      </span>
    ),
  },
  {
    id: "debate",
    title: "Debate",
    text: "Seats challenge each other, and you can jump in with an @mention",
    tint: "linear-gradient(150deg, #fde1ea, #ffe4d4 55%, #fdf0bf)",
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
    tint: "linear-gradient(150deg, #dcf2e3, #dcecfd 60%, #ece7ff)",
    chip: (
      <span className="flex w-full items-center gap-2">
        Overall
        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper-deep">
          <span className="block h-full w-[58%] rounded-full bg-signal" />
        </span>
        <span className="font-mono">58</span>
      </span>
    ),
  },
  {
    id: "diary",
    title: "Diary",
    text: "Every version saved, every promise checked at the next meeting",
    tint: "linear-gradient(150deg, #fdf0bf, #dcf2e3 55%, #dcecfd)",
    chip: (
      <span className="flex items-center gap-2">
        <Search className="size-4 text-ink-soft" />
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
      className="mx-auto w-full max-w-[1120px] px-5 py-16 sm:py-24"
    >
      <h2
        id="pillars-title"
        className="mx-auto max-w-[620px] text-center text-[36px] leading-[1.04] text-ink sm:text-[48px]"
      >
        One board that sees every angle of your idea
      </h2>
      <ol className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {pillars.map((p, i) => (
          <li
            key={p.id}
            className="group flex flex-col rounded-[20px] bg-white p-2 transition-shadow hover:shadow-[0_12px_32px_-12px_rgb(18_18_18/0.18)]"
          >
            <div
              className="grain relative grid h-[180px] place-items-center overflow-hidden rounded-[14px] px-3"
              style={{ background: p.tint }}
            >
              <div className="w-full max-w-[230px] rounded-xl bg-white/95 px-3 py-2.5 text-[12px] text-ink shadow-card transition-transform duration-500 ease-out group-hover:-translate-y-1">
                {p.chip}
              </div>
            </div>
            <div className="px-3 pt-4 pb-3">
              <h3 className="flex items-baseline gap-2 text-[20px] tracking-[-0.03em] text-ink">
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
