import { seats, type SeatId } from "@/lib/seats";

// Seats outside the default seven, used by some categories (plan.md 3.1)
export const extraSeats = {
  impact: { name: "Impact Officer", role: "Social impact and outcomes" },
  supplyChain: {
    name: "Supply Chain",
    role: "Sourcing, manufacturing, logistics",
  },
  manager: { name: "Manager", role: "Internal sponsor and priorities" },
  endUser: { name: "End User", role: "Day-to-day user of the result" },
} as const;

export type ExtraSeatId = keyof typeof extraSeats;
export type BoardSeatId = SeatId | ExtraSeatId;

export const defaultSeatIds: SeatId[] = seats.map((s) => s.id);

// Auto-seating by entry category
export const categorySeats: Record<string, BoardSeatId[]> = {
  saas: ["ceo", "cto", "cfo", "cmo", "legal", "customer"],
  marketplace: ["ceo", "cfo", "cmo", "customer", "legal"],
  socialImpact: ["ceo", "cfo", "customer", "legal", "impact"],
  hardware: ["ceo", "cto", "cfo", "supplyChain", "legal", "customer"],
  internal: ["manager", "cto", "cfo", "endUser"],
};

export function seatsForCategory(category: string): BoardSeatId[] {
  return categorySeats[category] ?? defaultSeatIds;
}

// Team roles that, when missing, call for a stronger seat
const gapSeat: Record<string, SeatId> = {
  Tech: "cto",
  Finance: "cfo",
  Sales: "cmo",
  Marketing: "cmo",
  Legal: "legal",
};

export function isSeatId(id: string): id is SeatId {
  return defaultSeatIds.includes(id as SeatId);
}

// Seats for the profile: keep valid AI picks, then add seats covering team gaps
export function recommendSeats(
  aiPicks: string[] | null | undefined,
  rolesCovered: string[],
): SeatId[] {
  const picks = (aiPicks ?? []).filter(isSeatId);
  const gaps = Object.entries(gapSeat)
    .filter(([role]) => !rolesCovered.includes(role))
    .map(([, seat]) => seat);
  const merged = [...new Set<SeatId>(["ceo", ...picks, ...gaps, "customer"])];
  return merged.slice(0, 6);
}
