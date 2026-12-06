// Default board seats with display data (plan.md 3.1 and landing section 6)
export type SeatId =
  "ceo" | "cto" | "cfo" | "cmo" | "legal" | "customer" | "investor";

export type Seat = {
  id: SeatId;
  name: string;
  role: string;
  focus: string[];
  sampleLine: string;
  initials: string;
  // Tailwind colour utilities kept as literals so they are not purged
  textClass: string;
  bgClass: string;
  borderClass: string;
};

export const seats: Seat[] = [
  {
    id: "ceo",
    name: "CEO",
    role: "Chief Executive",
    focus: ["Vision", "Strategy", "Focus", "Long-term fit"],
    sampleLine: "Is this the one thing you should be doing?",
    initials: "CE",
    textClass: "text-seat-ceo",
    bgClass: "bg-seat-ceo",
    borderClass: "border-seat-ceo",
  },
  {
    id: "cto",
    name: "CTO",
    role: "Chief Technology",
    focus: ["Feasibility", "Architecture", "Build effort", "Tech risk"],
    sampleLine: "Buildable, but not in the time you think.",
    initials: "CT",
    textClass: "text-seat-cto",
    bgClass: "bg-seat-cto",
    borderClass: "border-seat-cto",
  },
  {
    id: "cfo",
    name: "CFO",
    role: "Chief Financial",
    focus: ["Costs", "Pricing", "Unit economics", "Runway"],
    sampleLine: "Show me how this makes money.",
    initials: "CF",
    textClass: "text-seat-cfo",
    bgClass: "bg-seat-cfo",
    borderClass: "border-seat-cfo",
  },
  {
    id: "cmo",
    name: "CMO",
    role: "Chief Marketing",
    focus: ["Market size", "Positioning", "Competition", "Go-to-market"],
    sampleLine: "Who exactly is this for?",
    initials: "CM",
    textClass: "text-seat-cmo",
    bgClass: "bg-seat-cmo",
    borderClass: "border-seat-cmo",
  },
  {
    id: "legal",
    name: "Legal",
    role: "General Counsel",
    focus: ["Compliance", "Data privacy", "IP", "Regulatory risk"],
    sampleLine: "You're storing user data. Where's the privacy plan?",
    initials: "LG",
    textClass: "text-seat-legal",
    bgClass: "bg-seat-legal",
    borderClass: "border-seat-legal",
  },
  {
    id: "customer",
    name: "Customer",
    role: "Voice of the Customer",
    focus: ["Real pain", "Willingness to pay", "Clarity"],
    sampleLine: "Would I pay for this? Maybe. Convince me.",
    initials: "CU",
    textClass: "text-seat-customer",
    bgClass: "bg-seat-customer",
    borderClass: "border-seat-customer",
  },
  {
    id: "investor",
    name: "Investor",
    role: "Board Investor",
    focus: ["Return potential", "Defensibility", "Scalability", "Team"],
    sampleLine: "What stops a bigger company copying you?",
    initials: "IN",
    textClass: "text-seat-investor",
    bgClass: "bg-seat-investor",
    borderClass: "border-seat-investor",
  },
];

export const seatById = Object.fromEntries(
  seats.map((s) => [s.id, s]),
) as Record<SeatId, Seat>;
