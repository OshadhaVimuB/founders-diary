import type { SeatId } from "@/lib/seats";

// Marketing copy and sample data shared by the landing and pricing pages

export const navItems = [
  { label: "How it works", href: "/#how-it-works" },
  { label: "Product", href: "/#meeting" },
  { label: "Demo", href: "/#demo" },
  { label: "Pricing", href: "/pricing" },
  { label: "Docs", href: "/docs" },
] as const;

export const builtFor = [
  {
    id: "pitch",
    title: "Pitch",
    short: "Drop in the idea, rough or polished.",
    long: "Upload a PDF, DOCX or deck, or paste a paragraph. Tell the board what stage you're at.",
    points: [
      { seat: "ceo", text: "Board reads every page" },
      { seat: "cmo", text: "Gaps flagged before the meeting" },
      { seat: "legal", text: "Your file stays private" },
    ],
  },
  {
    id: "debate",
    title: "Debate",
    short: "Seven seats argue it out.",
    long: "Each seat reviews alone, then they challenge each other. Jump in with @mentions.",
    points: [
      { seat: "cfo", text: "CFO questions the pricing" },
      { seat: "cto", text: "CTO replies to the CFO" },
      { seat: "customer", text: "You answer, scores move" },
    ],
  },
  {
    id: "report",
    title: "Report",
    short: "A ruling, scores and next steps.",
    long: "SWOT, risks, questions and recommendations, each linked to the sentence it came from.",
    points: [
      { seat: "investor", text: "Go, Revise or Kill vote" },
      { seat: "cfo", text: "Scores on six dimensions" },
      { seat: "legal", text: "Risk heatmap" },
    ],
  },
  {
    id: "revise",
    title: "Revise",
    short: "Bring it back. The board remembers.",
    long: "Every version goes in your diary. The board checks what you promised last time.",
    points: [
      { seat: "ceo", text: "Version history with diffs" },
      { seat: "cmo", text: "Commitments checked" },
      { seat: "customer", text: "Board learns your feedback" },
    ],
  },
] satisfies {
  id: string;
  title: string;
  short: string;
  long: string;
  points: { seat: SeatId; text: string }[];
}[];

export const seatGroups = [
  {
    id: "direction",
    title: "Direction and build",
    text: "The CEO asks if this is the one thing worth doing. The CTO asks if you can actually build it, and how long it really takes.",
    seats: ["ceo", "cto"],
  },
  {
    id: "money",
    title: "Money and return",
    text: "The CFO checks unit economics and runway. The Investor asks what stops a bigger company copying you.",
    seats: ["cfo", "investor"],
  },
  {
    id: "market",
    title: "Market and customer",
    text: "The CMO wants to know exactly who it's for. The Customer says whether they would pay, and what would make them.",
    seats: ["cmo", "customer"],
  },
  {
    id: "risk",
    title: "Risk and custom seats",
    text: "Legal covers privacy, IP and compliance. Add your own seat with its own role, priorities and tone.",
    seats: ["legal"],
  },
] satisfies { id: string; title: string; text: string; seats: SeatId[] }[];

export const audiences = [
  {
    who: "Solo founders",
    how: "Stress-test the idea before you build it or pitch it.",
  },
  {
    who: "Student founders",
    how: "Validate side projects and competition entries without waiting for office hours.",
  },
  {
    who: "Small business owners",
    how: "Pressure-test an expansion, a new product or a price change.",
  },
  {
    who: "Product teams",
    how: "Rehearse a proposal before it goes to management.",
  },
  {
    who: "Accelerators",
    how: "Pre-screen applications with the same rubric every time.",
  },
] as const;

export const sampleCards = [
  {
    name: "The Builder",
    no: "#0042",
    seat: "cto",
    top: "Build 88",
    line: "Ships fast, prices last. Survived a Kill vote.",
  },
  {
    name: "The Visionary",
    no: "#0117",
    seat: "ceo",
    top: "Vision 91",
    line: "Big picture first. Five commitments kept.",
  },
  {
    name: "The Hustler",
    no: "#0230",
    seat: "customer",
    top: "Hustle 94",
    line: "Talks to customers weekly. Revised four times.",
  },
  {
    name: "The Strategist",
    no: "#0089",
    seat: "cmo",
    top: "Market 86",
    line: "Knows the niche cold. Turned a Revise into a Go.",
  },
  {
    name: "The Operator",
    no: "#0311",
    seat: "cfo",
    top: "Money 83",
    line: "Margins before marketing. Never missed a check-in.",
  },
] satisfies {
  name: string;
  no: string;
  seat: SeatId;
  top: string;
  line: string;
}[];

export const tiers = [
  {
    name: "Free",
    note: "Free during beta",
    blurb: "For trying the board",
    cta: "Get started",
    includesLabel: "Includes:",
    groups: [
      {
        title: "Board meetings",
        items: ["Limited meetings", "Five default seats", "Board report"],
      },
      { title: "Diary", items: ["Version history", "Founder Card"] },
    ],
  },
  {
    name: "Pro",
    note: "Planned",
    blurb: "For founders in motion",
    cta: "Join the beta",
    includesLabel: "Everything in Free, and:",
    groups: [
      {
        title: "Board meetings",
        items: [
          "Unlimited meetings",
          "All seven seats",
          "Custom seats",
          "Pitch rehearsal mode",
        ],
      },
      { title: "Reports", items: ["PDF export", "1:1 seat chats"] },
    ],
    popular: true,
  },
  {
    name: "Teams",
    note: "Planned",
    blurb: "For co-founders and product teams",
    cta: "Join the beta",
    includesLabel: "Everything in Pro, and:",
    groups: [
      {
        title: "Collaboration",
        items: ["Shared boards", "Human members beside AI seats", "Comments"],
      },
    ],
  },
  {
    name: "Accelerator",
    note: "Planned",
    blurb: "For programmes and incubators",
    cta: "Join the beta",
    includesLabel: "Everything in Teams, and:",
    groups: [
      {
        title: "Cohorts",
        items: [
          "Bulk application screening",
          "Consistent scoring",
          "Cohort insights",
        ],
      },
    ],
  },
];

export const compareColumns = [
  "Friends and family",
  "Paid advisors",
  "Generic AI chat",
  "Founders Diary",
];

export const compareRows: { label: string; values: string[] }[] = [
  {
    label: "Honest, critical feedback",
    values: ["Rarely", "Yes", "Sometimes", "Yes"],
  },
  {
    label: "Multiple expert perspectives",
    values: ["No", "Costly", "No", "Yes"],
  },
  { label: "Available any time", values: ["Yes", "No", "Yes", "Yes"] },
  {
    label: "Remembers your journey",
    values: ["Sometimes", "Sometimes", "No", "Yes"],
  },
  {
    label: "Tracks whether advice worked",
    values: ["No", "Rarely", "No", "Yes"],
  },
  { label: "Cost", values: ["Free", "High", "Low", "Free to start"] },
];

export const faqs = [
  {
    q: "Is my proposal private?",
    a: "Yes. Only you can see it, and you can delete any entry, or everything, at any time.",
  },
  {
    q: "Is this legal or financial advice?",
    a: "No. The board gives structured guidance to help you think. For legal or financial decisions, talk to a qualified professional.",
  },
  {
    q: "What files can I upload?",
    a: "PDF and Word (.docx) files up to 10 MB, or paste text straight into the editor.",
  },
  {
    q: "How is it different from asking ChatGPT?",
    a: "Several seats with different agendas debate your proposal, every finding links to your own words, the board remembers past entries, and it learns from real outcomes.",
  },
  {
    q: "Can I add my own board members?",
    a: "Yes. Custom seats let you add a persona with its own role, priorities and tone.",
  },
  {
    q: "What will paid plans cost?",
    a: "Prices are not set yet. Everything that exists today is free while we build.",
  },
];
