import { site } from "@/lib/site";
import type { Section } from "./types";

export const about: Section[] = [
  {
    id: "why",
    heading: "Why we built it",
    blocks: [
      {
        t: "p",
        text: "Most founders make their biggest decisions alone. A real board is expensive, advisors are busy, and friends are kind. So ideas get to investors, customers and the bank before anyone has seriously tried to break them.",
      },
      {
        t: "p",
        text: `${site.name} gives every founder a board that will read the whole proposal, disagree with each other, and tell you which assumption could sink you, before it costs you money.`,
      },
    ],
  },
  {
    id: "what-it-is",
    heading: "What it is",
    blocks: [
      {
        t: "p",
        text: "An AI board of up to seven seats, a live debate you can join, a scored report where every finding points to your own words, and a diary that remembers your versions, commitments and feedback. Read the [docs](/docs) for how each part works.",
      },
    ],
  },
  {
    id: "principles",
    heading: "What we believe",
    blocks: [
      {
        t: "ul",
        items: [
          "**Evidence over flattery.** A finding you cannot trace to your proposal is flagged as general knowledge.",
          "**Disagreement is useful.** Seats have different agendas on purpose.",
          "**Your ideas are yours.** Private by default, deletable at any time, never used to train models.",
          "**Guidance, not advice.** We help you think. You decide.",
          "**Progress over one-off answers.** The value is in revising, and in keeping promises to yourself.",
        ],
      },
    ],
  },
  {
    id: "built-with",
    heading: "How it is built",
    blocks: [
      {
        t: "p",
        text: `${site.builtWith}. Sign-in, data, files and the meeting runner all run on managed AWS services. See [security](/security).`,
      },
    ],
  },
  {
    id: "beta",
    heading: "Where we are",
    blocks: [
      {
        t: "p",
        text: "We are in beta and free to use. Things will change, and your feedback shapes what we build next. See the [changelog](/changelog) and [pricing](/pricing).",
      },
    ],
  },
];

export const contact: Section[] = [
  {
    id: "email",
    heading: "Email us",
    blocks: [
      {
        t: "p",
        text: `For anything at all: [${site.email}](mailto:${site.email}). We read everything and aim to reply within three working days.`,
      },
    ],
  },
  {
    id: "what-to-include",
    heading: "What helps us help you",
    blocks: [
      {
        t: "ul",
        items: [
          "The email address you signed up with, so we can find your account.",
          "What you were doing and what you expected.",
          "The page address and a screenshot if something looked wrong.",
          "Never send your password. We will never ask for it.",
        ],
      },
    ],
  },
  {
    id: "topics",
    heading: "Common requests",
    blocks: [
      {
        t: "table",
        head: ["I want to", "Do this"],
        rows: [
          ["Delete my account and data", "Email us from your sign-up address with the subject Delete my account"],
          ["Report a security issue", "Email with the subject Security and read the [security page](/security)"],
          ["Ask about my data", "See the [privacy policy](/privacy), or email us"],
          ["Suggest a feature", "Email us. We keep a list and tell you if it ships"],
          ["Learn how something works", "Search the [docs](/docs)"],
        ],
      },
    ],
  },
];

export const changelog: Section[] = [
  {
    id: "beta-4",
    heading: "Talk back to the board",
    blocks: [
      { t: "p", text: "December 2026" },
      {
        t: "ul",
        items: [
          "Answer the board's questions inline on the report. The seat replies and may move its scores.",
          "Challenge a finding. The seat defends it, softens it or withdraws it, and the outcome is saved.",
          "Chat privately with any seat about a report.",
          "A collectible Founder Card page with flip, tilt, a seeded design and PNG download.",
          "Export a report as a PDF from the report page.",
          "Your profile now tracks recurring risks and blind spot hypotheses after each meeting.",
          "Sharper seat personalities, a Legal seat on SaaS and hardware boards, and a clearer Go, Revise or Kill verdict.",
        ],
      },
    ],
  },
  {
    id: "beta-3",
    heading: "Diary, memory and a livelier dashboard",
    blocks: [
      { t: "p", text: "December 2026" },
      {
        t: "ul",
        items: [
          "Revise a proposal into new versions and compare them side by side.",
          "Accept recommendations as commitments. The board checks them in your next meeting.",
          "Rate findings Useful, Wrong or Already knew. Wrong teaches the seat.",
          "The board recalls relevant notes from earlier entries.",
          "A new dashboard with your latest verdict, score trend, open commitments and what is waiting.",
          "A grouped sidebar, and up to 15 board meetings a day.",
          "Board messages now appear one at a time, like a person typing.",
          "Docs, security, cookies and about pages.",
        ],
      },
    ],
  },
  {
    id: "beta-2",
    heading: "Board reports",
    blocks: [
      { t: "p", text: "December 2026" },
      {
        t: "ul",
        items: [
          "Full report page with verdict, six-dimension scores, radar chart and seat grid.",
          "SWOT findings tagged as cited or general knowledge, with links back to the exact proposal line.",
          "Risk heatmap, issues by severity, questions for you and ranked recommendations.",
        ],
      },
    ],
  },
  {
    id: "beta-1b",
    heading: "Live board meetings",
    blocks: [
      { t: "p", text: "December 2026" },
      {
        t: "ul",
        items: [
          "Seats review alone, debate where they disagree, vote, and a chair writes the verdict.",
          "Observer, Participant and Chair modes, @mentions, pause and vote now.",
          "Entries with PDF and DOCX upload, a rich editor and a gap check before the meeting.",
        ],
      },
    ],
  },
  {
    id: "beta-1",
    heading: "Accounts and Founder Card",
    blocks: [
      { t: "p", text: "December 2026" },
      {
        t: "ul",
        items: [
          "Sign up, one-screen onboarding and your Founder Card.",
          "Light and dark themes.",
          "Landing page with a live demo, and pricing.",
        ],
      },
    ],
  },
];
