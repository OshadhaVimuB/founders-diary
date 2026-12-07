"use client";

import { useEffect, useRef, useState } from "react";

const reduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Counts up to a number once; shows the number straight away with reduced motion
export function useCountUp(to: number, ms = 900) {
  const [n, setN] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    if (reduced()) return;
    const start = performance.now();
    const base = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / ms);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(base + (to - base) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
      else from.current = to;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, ms]);
  return reduced() ? to : n;
}

// True one frame after mount, to start width and stroke transitions
export function useEntered() {
  const [on, setOn] = useState(reduced());
  useEffect(() => {
    const id = requestAnimationFrame(() => setOn(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return on;
}

// Circular score gauge that draws itself in
export function ScoreRing({
  score,
  size = 148,
}: Readonly<{ score: number; size?: number }>) {
  const on = useEntered();
  const n = useCountUp(score, 1100);
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div
      role="img"
      aria-label={`Board score ${score} out of 100`}
      className="relative shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-paper/15"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          className="stroke-signal"
          strokeDasharray={c}
          strokeDashoffset={on ? c * (1 - score / 100) : c}
          style={{
            transition: "stroke-dashoffset 1.1s cubic-bezier(0.22,1,0.36,1)",
          }}
        />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span className="tabular text-[40px] leading-none font-semibold tracking-[-0.03em]">
          {n}
        </span>
        <span className="mt-1 text-[12px] text-paper/60">out of 100</span>
      </div>
    </div>
  );
}
