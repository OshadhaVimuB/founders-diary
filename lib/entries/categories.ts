import {
  extraSeats,
  seatsForCategory,
  type BoardSeatId,
} from "@/lib/board/seating";
import { seatById, type SeatId } from "@/lib/seats";

export const categories = [
  { id: "saas", label: "SaaS" },
  { id: "marketplace", label: "Marketplace" },
  { id: "socialImpact", label: "Social impact" },
  { id: "hardware", label: "Hardware" },
  { id: "internal", label: "Internal project" },
  { id: "other", label: "Other" },
] as const;

export type CategoryId = (typeof categories)[number]["id"];

export const categoryLabel = (id?: string | null) =>
  categories.find((c) => c.id === id)?.label ?? "Other";

// Board for a category; "other" uses the founder's own recommended seats
export function boardFor(
  category: string,
  profileSeats: string[],
): BoardSeatId[] {
  if (category === "other" && profileSeats.length)
    return profileSeats as BoardSeatId[];
  return seatsForCategory(category);
}

export function seatName(id: string) {
  if (id in seatById) return seatById[id as SeatId].name;
  return extraSeats[id as keyof typeof extraSeats]?.name ?? id;
}

export const reviewGoals = [
  "Validate the idea",
  "Prepare a pitch",
  "Raise funding",
  "Get internal approval",
  "Plan growth",
];

export const entryStatus: Record<string, { label: string; className: string }> =
  {
    draft: { label: "Draft", className: "bg-paper text-ink-soft" },
    gapCheck: {
      label: "Gap check",
      className: "bg-tint-butter text-vote-revise",
    },
    ready: {
      label: "Ready for the board",
      className: "bg-tint-mint text-vote-go",
    },
    meeting: { label: "In meeting", className: "bg-tint-sky text-ink" },
    reported: { label: "Reported", className: "bg-tint-lilac text-ink" },
    archived: { label: "Archived", className: "bg-paper text-ink-faint" },
  };
