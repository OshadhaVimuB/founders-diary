import type { SeatId } from "@/lib/seats";

// Synthetic sample report for the landing preview
export const sampleProposal = [
  {
    id: "s1",
    text: "Afterword records team calls and writes the notes and action items.",
  },
  {
    id: "s2",
    text: "Teams pay £12 a seat a month for unlimited calls.",
  },
  {
    id: "s3",
    text: "We start with agencies of 10 to 50 people and expand to in-house teams next year.",
  },
  {
    id: "s4",
    text: "Agencies bill by the hour, so call notes double as timesheets.",
  },
  {
    id: "s5",
    text: "Call recordings and transcripts are stored in our cloud.",
  },
  { id: "s6", text: "We plan to launch in two months with two engineers." },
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
    text: "Nobody likes writing up calls, and agencies do it all day.",
    evidence: "s1",
    confidence: "High",
  },
  {
    id: "f2",
    type: "Weakness",
    seat: "cfo",
    text: "Unlimited calls at £12 loses money past 30 hours a seat.",
    evidence: "s2",
    confidence: "High",
  },
  {
    id: "f3",
    type: "Opportunity",
    seat: "cfo",
    text: "Timesheets give agencies a reason to pay beyond notes.",
    evidence: "s4",
    confidence: "Medium",
  },
  {
    id: "f4",
    type: "Threat",
    seat: "legal",
    text: "Recording people who never signed up needs a consent flow.",
    evidence: "s5",
    confidence: "High",
  },
  {
    id: "f5",
    type: "Weakness",
    seat: "cto",
    text: "Two engineers and two months is optimistic for good speaker labels.",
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
  { title: "Agency churn", likelihood: 1, impact: 2, seat: "cmo" as SeatId },
];

export const sampleRecommendations = [
  { text: "Cap plans at 20 call hours a seat", impact: "High", effort: "Low" },
  {
    text: "Add a consent flow before recording",
    impact: "High",
    effort: "Low",
  },
  { text: "Pilot with three agencies first", impact: "Medium", effort: "Low" },
];
