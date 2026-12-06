import type { ThreadItem } from "./types";

// Sample pitch used across the landing page (synthetic, labelled as sample)
export const samplePitch = {
  name: "Afterword",
  file: "Afterword pitch v1.pdf",
  summary: "AI meeting notes for agencies, £12 a seat a month.",
};

// Scripted hero meeting; first `initialVisible` items render on the server
export const meetingScript: ThreadItem[] = [
  { kind: "divider", id: "d1", label: "Board meeting · Afterword v1 · sample" },
  {
    kind: "message",
    id: "m1",
    author: "founder",
    time: "19:02",
    sample: true,
    text: "AI meeting notes for agencies. It records calls and sends the action items to your task tracker. £12 a seat a month, unlimited calls. We launch in two months.",
    attachment: { name: samplePitch.file, meta: "PDF · 9 pages" },
  },
  {
    kind: "message",
    id: "m2",
    author: "ceo",
    time: "19:03",
    text: "Clear pain, crowded market. Why would a team switch from the notes their video tool already writes?",
  },
  {
    kind: "message",
    id: "m3",
    author: "cfo",
    time: "19:03",
    sample: true,
    quote: { author: "founder", text: "£12 a seat a month, unlimited calls" },
    text: "Each call hour costs you about £0.40 to transcribe and summarise. Past 30 hours a month, every seat loses you money.",
    score: { label: "Financials", to: 48 },
  },
  {
    kind: "message",
    id: "m4",
    author: "cto",
    time: "19:04",
    text: "@CFO cap it at 20 hours a seat and summarise with a smaller model. Speaker labels on bad audio are hard, so four months, not two.",
  },
  {
    kind: "message",
    id: "m5",
    author: "customer",
    time: "19:04",
    text: "I'd pay £12 if the action items land in my tracker without me editing them.",
  },
  {
    kind: "message",
    id: "m6",
    author: "legal",
    time: "19:05",
    text: "You record people who never signed up. Where's the consent flow?",
  },
  {
    kind: "message",
    id: "m7",
    author: "founder",
    time: "19:06",
    text: "@CFO agencies bill clients by the hour. We turn calls into timesheets, so they pay for the time saved.",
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
    revise: 4,
    kill: 1,
    ruling:
      "Revise. Cap hours per seat, add a consent flow, prove the action items are right, then bring it back.",
  },
];

export const initialVisible = 4;
