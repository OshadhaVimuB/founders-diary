import type { SeatId } from "@/lib/seats";

// Synthetic sample report for the landing preview
export const sampleProposal = [
  {
    id: "s1",
    text: "Loop picks up laundry from student halls and returns it washed and folded.",
  },
  {
    id: "s2",
    text: "Students pay £12 a month for unlimited bags, returned within 48 hours.",
  },
  {
    id: "s3",
    text: "We start with three halls on one campus and expand to the city next year.",
  },
  {
    id: "s4",
    text: "Two halls have offered a free storage room for our depot.",
  },
  {
    id: "s5",
    text: "Orders, room numbers and payment details are stored in our booking app.",
  },
  { id: "s6", text: "We plan to launch in two months with one van." },
];

export type FindingType = "Strength" | "Weakness" | "Opportunity" | "Threat";

export type SampleFinding = {
  id: string;
  type: FindingType;
  seat: SeatId;
  text: string;
  evidence: string;
  confidence: "High" | "Medium" | "Low";
};

export const sampleFindings: SampleFinding[] = [
  {
    id: "f1",
    type: "Strength",
    seat: "customer",
    text: "A weekly chore students hate, solved where they live.",
    evidence: "s1",
    confidence: "High",
  },
  {
    id: "f2",
    type: "Weakness",
    seat: "cfo",
    text: "Unlimited bags at £12 loses money past eight pickups a month.",
    evidence: "s2",
    confidence: "High",
  },
  {
    id: "f3",
    type: "Opportunity",
    seat: "cfo",
    text: "Free depot space removes the largest fixed cost.",
    evidence: "s4",
    confidence: "Medium",
  },
  {
    id: "f4",
    type: "Threat",
    seat: "legal",
    text: "Room numbers and payments need a privacy and liability plan.",
    evidence: "s5",
    confidence: "High",
  },
  {
    id: "f5",
    type: "Weakness",
    seat: "cto",
    text: "One van and two months is optimistic for three halls.",
    evidence: "s6",
    confidence: "Medium",
  },
];

export const sampleDimensions = [
  { label: "Market", value: 72 },
  { label: "Feasibility", value: 55 },
  { label: "Financials", value: 61 },
  { label: "Risk", value: 47 },
  { label: "Execution", value: 52 },
  { label: "Originality", value: 64 },
];

export const sampleOverall = 58;

// Likelihood and impact on a 1 to 3 scale
export const sampleRisks = [
  { title: "Unit economics", likelihood: 3, impact: 3, seat: "cfo" as SeatId },
  { title: "Data privacy", likelihood: 2, impact: 3, seat: "legal" as SeatId },
  { title: "Launch delay", likelihood: 3, impact: 2, seat: "cto" as SeatId },
  { title: "Hall churn", likelihood: 1, impact: 2, seat: "cmo" as SeatId },
];

export const sampleRecommendations = [
  { text: "Cap the plan at six bags a month", impact: "High", effort: "Low" },
  { text: "Write a one-page privacy plan", impact: "High", effort: "Low" },
  { text: "Pilot one hall before three", impact: "Medium", effort: "Low" },
];
