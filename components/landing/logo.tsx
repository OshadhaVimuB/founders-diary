import { cn } from "@/lib/utils";

// Seven seat dots on an arc close the bar into a "D"; the orange dot is the founder
const dots = [
  [12, 5],
  [17.5, 6.47],
  [21.53, 10.5],
  [23, 16],
  [21.53, 21.5],
  [17.5, 25.53],
  [12, 27],
] as const;

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 32"
      className={cn("h-7 w-auto", className)}
      aria-hidden
      focusable="false"
    >
      <rect
        x="5"
        y="3.2"
        width="3.6"
        height="25.6"
        rx="1.8"
        fill="currentColor"
      />
      {dots.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={i === 3 ? 2.6 : 2.2}
          fill={i === 3 ? "var(--signal)" : "currentColor"}
        />
      ))}
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-1.5", className)}>
      <LogoMark />
      <span className="font-heading text-[21px] font-medium tracking-[-0.05em]">
        founders diary
      </span>
    </span>
  );
}
