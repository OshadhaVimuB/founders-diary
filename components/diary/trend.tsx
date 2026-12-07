"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type TrendPoint = { label: string; score: number; title: string };

// Overall board score for each report, oldest first
export function ScoreTrend({
  points,
  className,
}: Readonly<{ points: TrendPoint[]; className?: string }>) {
  return (
    <div
      role="img"
      aria-label={`Board scores over time: ${points.map((p) => `${p.title} ${p.score}`).join(", ")}`}
      className={className ?? "h-[200px]"}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points} margin={{ top: 8, right: 12, left: -16 }}>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 50, 100]}
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            cursor={{ stroke: "var(--border)" }}
            contentStyle={{
              background: "var(--card)",
              border: "1px solid var(--border)",
              borderRadius: 10,
              fontSize: 13,
            }}
            formatter={(v) => [`${v}/100`, "Board score"]}
            labelFormatter={(_, p) => p?.[0]?.payload?.title ?? ""}
          />
          <Line
            dataKey="score"
            stroke="var(--signal)"
            strokeWidth={2}
            dot={{ r: 3, fill: "var(--signal)", strokeWidth: 0 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
