import { cn } from "@/lib/utils";
import { seatName } from "@/lib/entries/categories";

// Shared bust: head and shoulders, drawn in the tile's foreground colour
function Bust() {
  return (
    <>
      <circle cx="22" cy="21" r="8" className="fill-white" />
      <path d="M5 48c0-10 7-16.5 17-16.5S39 38 39 48z" className="fill-white" />
    </>
  );
}

const cut = "fill-none stroke-(--tile)";
const prop = "fill-none stroke-white";

// One illustration per seat: the bust plus a prop for the role
const art: Record<string, React.ReactNode> = {
  ceo: (
    <>
      <Bust />
      <path d="M22 33l-2.6 3.6 1.6 9.4h2l1.6-9.4z" className="fill-(--tile)" />
      <path d="M15.5 32.5l6.5 7 6.5-7" className={cn(cut, "stroke-[1.6]")} />
      <path
        d="M38 6l1.5 3.3 3.5.4-2.6 2.4.7 3.5L38 13.800l-3.1 1.8.7-3.500L33 9.700l3.5-.4z"
        className="fill-white"
      />
    </>
  ),
  cto: (
    <>
      <Bust />
      <circle cx="18.5" cy="21" r="3" className={cn(cut, "stroke-[1.5]")} />
      <circle cx="25.5" cy="21" r="3" className={cn(cut, "stroke-[1.5]")} />
      <path d="M21.5 21h1" className={cn(cut, "stroke-[1.5]")} />
      <path
        d="M35 7l-4 4.5 4 4.500M41 7l4 4.5-4 4.5"
        className={cn(prop, "stroke-[2]")}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  cfo: (
    <>
      <Bust />
      <path
        d="M22 33l-2.6 3.6 1.6 9.400h2l1.6-9.400z"
        className="fill-(--tile)"
      />
      <circle cx="38" cy="11" r="6.5" className="fill-white" />
      <circle cx="38" cy="11" r="3.8" className={cn(cut, "stroke-[1.4]")} />
      <path
        d="M38 9v4"
        className={cn(cut, "stroke-[1.4]")}
        strokeLinecap="round"
      />
    </>
  ),
  cmo: (
    <>
      <Bust />
      <path d="M31 12l10-5v14l-10-5z" className="fill-white" />
      <rect
        x="27"
        y="10.5"
        width="4.5"
        height="3.5"
        rx="1"
        className="fill-white"
      />
      <path
        d="M44 11a4 4 0 0 1 0 3"
        className={cn(prop, "stroke-[1.6]")}
        strokeLinecap="round"
      />
    </>
  ),
  legal: (
    <>
      <Bust />
      <path
        d="M22 33l-2.6 3.6 1.6 9.400h2l1.6-9.400z"
        className="fill-(--tile)"
      />
      <path
        d="M38 6v15M32 21h12M30 10h16"
        className={cn(prop, "stroke-[1.8]")}
        strokeLinecap="round"
      />
      <path
        d="M30 10l-3.5 6.500h7zM46 10l-3.5 6.500h7z"
        className="fill-white"
      />
    </>
  ),
  customer: (
    <>
      <Bust />
      <path
        d="M18.5 23.500c1.8 2 5.2 2 7 0"
        className={cn(cut, "stroke-[1.5]")}
        strokeLinecap="round"
      />
      <path
        d="M38 21c-6-4.2-8.5-7.2-8.5-9.800a4.3 4.3 0 0 1 8.5-1.4 4.3 4.3 0 0 1 8.5 1.400c0 2.6-2.5 5.6-8.5 9.800z"
        className="fill-white"
      />
    </>
  ),
  investor: (
    <>
      <Bust />
      <path
        d="M22 33l-2.6 3.6 1.6 9.400h2l1.6-9.400z"
        className="fill-(--tile)"
      />
      <path
        d="M29 19l6-6 4 4 7-8M41 9h5v5"
        className={cn(prop, "stroke-[2]")}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  impact: (
    <>
      <Bust />
      <path
        d="M32 22c0-9 4.5-14 12-14 0 9-4 14-12 14z"
        className="fill-white"
      />
      <path
        d="M32 22l8-8"
        className={cn(cut, "stroke-[1.4]")}
        strokeLinecap="round"
      />
    </>
  ),
  supplyChain: (
    <>
      <Bust />
      <path d="M38 6l8 3.500v9L38 22l-8-3.500v-9z" className="fill-white" />
      <path
        d="M30 9.500l8 3.5 8-3.500M38 13v9"
        className={cn(cut, "stroke-[1.4]")}
      />
    </>
  ),
  manager: (
    <>
      <Bust />
      <rect
        x="30"
        y="6"
        width="15"
        height="17"
        rx="2.5"
        className="fill-white"
      />
      <path
        d="M34 12h7M34 16h7M34 20h4"
        className={cn(cut, "stroke-[1.5]")}
        strokeLinecap="round"
      />
    </>
  ),
  endUser: (
    <>
      <Bust />
      <path d="M31 6l13 6-5.5 2L35 20z" className="fill-white" />
    </>
  ),
};

export const hasPortrait = (id: string) => id in art;

const sizes = {
  xs: "size-4 rounded-[5px] text-[7px]",
  sm: "size-6 rounded-[7px] text-[9px]",
  md: "size-9 rounded-[10px] text-[12px]",
  lg: "size-12 rounded-[14px] text-sm",
};

// Board member tile: an illustration for built-in seats, initials for seats the user adds
export function SeatPortrait({
  id,
  size = "md",
  className,
}: Readonly<{
  id: string;
  size?: keyof typeof sizes;
  className?: string;
}>) {
  const drawn = hasPortrait(id) && size !== "xs";
  // Built-in seats are coloured; seats the user adds keep the plain initials tile
  const colour = hasPortrait(id) ? `var(--seat-${id})` : undefined;
  return (
    <span
      aria-hidden
      style={
        colour
          ? ({
              backgroundColor: colour,
              "--tile": colour,
            } as React.CSSProperties)
          : undefined
      }
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden font-mono font-medium",
        colour ? "text-white" : "bg-ink text-paper",
        sizes[size],
        className,
      )}
    >
      {drawn ? (
        <svg viewBox="0 0 48 48" className="size-full">
          {art[id]}
        </svg>
      ) : (
        seatName(id).slice(0, 2).toUpperCase()
      )}
    </span>
  );
}
