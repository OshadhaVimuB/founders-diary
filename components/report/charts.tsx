"use client";

import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";
import { cn } from "@/lib/utils";
import {
  DIMENSIONS,
  dimensionLabel,
  seatAverage,
  type Scores,
} from "@/lib/scoring";
import { SeatAvatar, speakerName } from "@/components/meeting/parts";
import type { Risk } from "@/lib/meetings/report";

// Board score per dimension on a radar
export function DimensionRadar({ scores }: Readonly<{ scores: Scores }>) {
  const data = DIMENSIONS.map((d) => ({
    dimension: `${dimensionLabel[d]} ${scores[d]}`,
    score: scores[d],
    typical: 50,
  }));
  return (
    <div className="grid items-center gap-5 sm:grid-cols-[minmax(0,1fr)_200px]">
      <div
        role="img"
        aria-label={`Radar chart of board scores: ${data.map((d) => `${d.dimension} ${d.score}`).join(", ")}`}
        className="h-[260px]"
      >
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} outerRadius="72%">
            <PolarGrid stroke="var(--border)" />
            <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
            <PolarAngleAxis
              dataKey="dimension"
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            />
            <Radar
              dataKey="typical"
              stroke="var(--muted-foreground)"
              strokeDasharray="4 4"
              strokeWidth={1}
              fill="none"
              isAnimationActive={false}
            />
            <Radar
              dataKey="score"
              stroke="var(--signal)"
              strokeWidth={2}
              fill="var(--signal)"
              fillOpacity={0.18}
              isAnimationActive={false}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
      <ul className="grid gap-2.5">
        <li className="text-[12px] text-ink-faint">
          Dashed ring: 50, a typical early proposal
        </li>
        {DIMENSIONS.map((d) => (
          <li key={d}>
            <div className="flex justify-between text-[13px]">
              <span className="text-ink-soft">{dimensionLabel[d]}</span>
              <span className="tabular text-ink">{scores[d]}</span>
            </div>
            <div className="mt-1 h-1 rounded-full bg-paper-deep" aria-hidden>
              <div
                className="h-full rounded-full bg-signal"
                style={{ width: `${scores[d]}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

const tier = (n: number) =>
  n >= 70
    ? "bg-tint-mint text-vote-go"
    : n < 45
      ? "bg-tint-blush text-vote-kill"
      : "bg-paper-deep text-ink";

// Every seat's score on every dimension
export function SeatScoreGrid({
  bySeat,
}: Readonly<{ bySeat: Record<string, Scores> }>) {
  const seats = Object.keys(bySeat);
  return (
    <div className="-mx-1 overflow-x-auto px-1">
      <table className="w-full min-w-[520px] border-separate border-spacing-y-1 text-[13px]">
        <thead>
          <tr className="text-left text-ink-soft">
            <th scope="col" className="pb-1 font-normal">
              Seat
            </th>
            {DIMENSIONS.map((d) => (
              <th
                key={d}
                scope="col"
                className="pb-1 text-center font-normal"
              >
                {dimensionLabel[d]}
              </th>
            ))}
            <th scope="col" className="pb-1 text-center font-normal">
              Average
            </th>
          </tr>
        </thead>
        <tbody>
          {seats.map((id) => (
            <tr key={id}>
              <th scope="row" className="pr-2 text-left font-normal">
                <span className="flex items-center gap-2 text-ink">
                  <SeatAvatar id={id} size="sm" />
                  {speakerName(id)}
                </span>
              </th>
              {DIMENSIONS.map((d) => (
                <td key={d} className="px-0.5 text-center">
                  <span
                    className={cn(
                      "tabular block rounded-[6px] py-1",
                      tier(bySeat[id][d]),
                    )}
                  >
                    {bySeat[id][d]}
                  </span>
                </td>
              ))}
              <td className="tabular px-0.5 text-center font-medium text-ink">
                {seatAverage(bySeat[id])}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type Placed = Risk & { seatId: string; n: number };

// Likelihood against impact, with each risk numbered on the grid
export function RiskHeatmap({ risks }: Readonly<{ risks: Placed[] }>) {
  if (risks.length === 0)
    return <p className="text-[14px] text-ink-soft">No risks were raised.</p>;
  const levels = [5, 4, 3, 2, 1];
  return (
    <div className="grid gap-5 sm:grid-cols-[320px_minmax(0,1fr)]">
      <div>
        <div className="flex gap-2">
          <span
            className="text-[12px] text-ink-faint [writing-mode:vertical-rl] rotate-180"
            aria-hidden
          >
            Impact
          </span>
          <div className="flex flex-col justify-around pb-0 text-[11px] text-ink-faint" aria-hidden>
            {levels.map((l) => (
              <span key={l} className="tabular">{l}</span>
            ))}
          </div>
          <div className="grid flex-1 grid-cols-5 gap-1">
            {levels.flatMap((impact) =>
              [1, 2, 3, 4, 5].map((likelihood) => {
                const here = risks.filter(
                  (r) => r.impact === impact && r.likelihood === likelihood,
                );
                const heat = impact * likelihood;
                return (
                  <div
                    key={`${impact}-${likelihood}`}
                    className={cn(
                      "flex aspect-square flex-wrap content-center items-center justify-center gap-0.5 rounded-[6px] p-0.5",
                      heat >= 20
                        ? "bg-vote-kill/25"
                        : heat >= 15
                        ? "bg-tint-blush"
                        : heat >= 8
                          ? "bg-paper-deep"
                          : "bg-card ring-1 ring-border ring-inset",
                    )}
                  >
                    {here.map((r) => (
                      <span
                        key={r.n}
                        title={`${r.n}. ${r.title} (${speakerName(r.seatId)})`}
                        className="tabular grid size-5 place-items-center rounded-full bg-ink text-[11px] font-medium text-paper"
                      >
                        {r.n}
                      </span>
                    ))}
                  </div>
                );
              }),
            )}
          </div>
        </div>
        <div className="mt-1 flex justify-around pl-9 text-[11px] text-ink-faint" aria-hidden>
          {[1, 2, 3, 4, 5].map((l) => (
            <span key={l} className="tabular">{l}</span>
          ))}
        </div>
        <p className="mt-0.5 text-center text-[12px] text-ink-faint" aria-hidden>
          Likelihood
        </p>
      </div>
      <ol className="grid content-start gap-3 text-[14px]">
        {[...risks]
          .sort((a, b) => b.impact * b.likelihood - a.impact * a.likelihood)
          .map((r) => (
            <li key={r.n} className="flex gap-3">
              <span className="tabular grid size-5 shrink-0 place-items-center rounded-full bg-ink text-[11px] font-medium text-paper">
                {r.n}
              </span>
              <div className="min-w-0">
                <p className="text-ink">
                  {r.title}
                  <span className="text-ink-faint">
                    {" "}
                    · {speakerName(r.seatId)} · L{r.likelihood} I{r.impact}
                  </span>
                </p>
                {r.mitigation && (
                  <p className="mt-0.5 text-[13px] text-ink-soft">
                    Mitigation: {r.mitigation}
                  </p>
                )}
              </div>
            </li>
          ))}
      </ol>
    </div>
  );
}
