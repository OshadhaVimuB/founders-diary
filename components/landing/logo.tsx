import { cn } from "@/lib/utils";

// The founder (orange bar) faces the board (half-disc); together they form a "D"
export function LogoMark({ className }: Readonly<{ className?: string }>) {
  return (
    <svg
      viewBox="0 0 184 192"
      className={cn("h-7 w-auto", className)}
      aria-hidden
      focusable="false"
    >
      <rect width="48" height="192" rx="24" fill="var(--signal)" />
      <path d="M72 0h16a96 96 0 0 1 0 192H72z" fill="currentColor" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <LogoMark className="h-[26px]" />
      <span className="font-heading text-[21px] font-medium tracking-[-0.05em]">
        founders diary
      </span>
    </span>
  );
}
