import type { ThreadItem } from "./types";

// Sample pitch used across the landing page (synthetic, labelled as sample)
export const samplePitch = {
  name: "Loop",
  file: "Loop pitch v1.pdf",
  summary: "Laundry pickup for student halls, £12 a month.",
};

// Scripted hero meeting; first `initialVisible` items render on the server
export const meetingScript: ThreadItem[] = [
  { kind: "divider", id: "d1", label: "Board meeting · Loop v1 · sample" },
  {
    kind: "message",
    id: "m1",
    author: "founder",
    time: "19:02",
    sample: true,
    text: "Laundry pickup for student halls. £12 a month, unlimited bags, back in 48 hours. We launch in two months.",
    attachment: { name: samplePitch.file, meta: "PDF · 9 pages" },
  },
  {
    kind: "message",
    id: "m2",
    author: "ceo",
    time: "19:03",
    text: "Clear pain, clear buyer. Is campus the business, or the first step?",
  },
  {
    kind: "message",
    id: "m3",
    author: "cfo",
    time: "19:03",
    sample: true,
    quote: { author: "founder", text: "£12 a month, unlimited bags" },
    text: "Each pickup costs you about £3.10. Two bags a week and every customer loses you money.",
    score: { label: "Financials", to: 48 },
  },
  {
    kind: "message",
    id: "m4",
    author: "cto",
    time: "19:04",
    text: "@CFO cap it at six bags a month and one van route covers three halls. Buildable, but in four months, not two.",
  },
  {
    kind: "message",
    id: "m5",
    author: "customer",
    time: "19:04",
    text: "I'd pay £12 if it's back in 24 hours. 48 is a long time without a hoodie.",
  },
  {
    kind: "message",
    id: "m6",
    author: "legal",
    time: "19:05",
    text: "You're holding students' clothes and room numbers. Where's the liability and privacy plan?",
  },
  {
    kind: "message",
    id: "m7",
    author: "founder",
    time: "19:06",
    text: "@CFO two halls give us a free room for the depot. No rent.",
  },
  {
    kind: "message",
    id: "m8",
    author: "cfo",
    time: "19:06",
    text: "That changes the maths. Margin is thin, but it's there.",
    score: { label: "Financials", from: 48, to: 61 },
  },
  {
    kind: "vote",
    id: "v1",
    time: "19:08",
    go: 2,
    revise: 3,
    kill: 0,
    ruling:
      "Revise. Cap bags, add a 24-hour tier, write the privacy plan, then bring it back.",
  },
];

export const initialVisible = 4;
