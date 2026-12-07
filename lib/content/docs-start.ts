import type { Doc } from "./types";

export const startDocs: Doc[] = [
  {
    slug: "introduction",
    title: "What is Founders Diary",
    group: "Getting started",
    summary:
      "An AI board of directors that reviews your proposal, debates it, scores it, and remembers your journey.",
    sections: [
      {
        id: "overview",
        heading: "Overview",
        blocks: [
          {
            t: "p",
            text: "Founders Diary gives you a board of directors on demand. You upload or paste a proposal, a group of AI seats such as the CEO, CFO and Legal each review it on their own, then they debate where they disagree, vote, and a chair writes a verdict. You get a scored report where every finding points back to the sentence it came from.",
          },
          {
            t: "p",
            text: "The diary is what makes it different from a one-off chat. Every version of a proposal is kept, the board remembers what you promised last time, and it learns from the feedback you give.",
          },
        ],
      },
      {
        id: "what-you-get",
        heading: "What you get",
        blocks: [
          {
            t: "ul",
            items: [
              "**A board that fits you.** Seats are chosen from your Founder Card and the type of proposal.",
              "**A live debate.** Watch seats challenge each other, or step in with questions and answers.",
              "**A report you can act on.** Verdict, six scores, SWOT findings, risks, questions and ranked recommendations.",
              "**Evidence.** Each finding is tagged as cited from your proposal or general knowledge.",
              "**A diary.** Versions, side-by-side comparison, commitments and a score trend.",
              "**Memory.** The board recalls earlier entries and checks your commitments.",
            ],
          },
        ],
      },
      {
        id: "how-it-flows",
        heading: "How it flows",
        blocks: [
          {
            t: "ol",
            items: [
              "**Pitch.** Add your proposal and a little context.",
              "**Gap check.** The board asks for what is missing before it meets.",
              "**Debate.** Seats review, argue, and vote Go, Revise or Kill.",
              "**Report.** You get scores, findings and next steps.",
              "**Revise.** Improve the proposal, save a new version, and bring it back.",
            ],
          },
        ],
      },
      {
        id: "who-its-for",
        heading: "Who it is for",
        blocks: [
          {
            t: "p",
            text: "Solo founders and small teams who have no board, advisors who are hard to book, or a pitch they want pressure-tested before it meets a real investor. It also suits internal projects that need approval.",
          },
          {
            t: "note",
            title: "Guidance, not advice.",
            text: "The board helps you think. It is not legal or financial advice. See the [terms](/terms).",
          },
        ],
      },
    ],
  },
  {
    slug: "quickstart",
    title: "Quickstart",
    group: "Getting started",
    summary: "Go from sign-up to your first report in about ten minutes.",
    sections: [
      {
        id: "before-you-start",
        heading: "Before you start",
        blocks: [
          {
            t: "ul",
            items: [
              "A proposal, even a rough one: a PDF, a Word file, or a few paragraphs.",
              "About ten minutes. The meeting itself takes a few minutes and runs without you.",
            ],
          },
        ],
      },
      {
        id: "steps",
        heading: "The steps",
        blocks: [
          {
            t: "ol",
            items: [
              "**Sign up** at [/signup](/signup) with your email and confirm the code we send.",
              "**Answer five quick questions** in onboarding: name, stage, sector, team and feedback style. Press Meet my board.",
              "**Review your Founder Card** and keep or redraft it, then choose Looks good.",
              "**Create an entry.** Choose New entry, then upload a PDF or DOCX, or paste text. Name it, pick a category and add context such as budget and stage.",
              "**Answer the gap check.** Fill in what you can. Skipping is allowed, but answers sharpen the review.",
              "**Hold the meeting.** From the entry page, pick Observer, Participant or Chair and start. Stay and watch, or come back later.",
              "**Read the report.** Open it from the verdict card. Start with the verdict, the riskiest assumption and the test to run next.",
              "**Act.** Accept the recommendations you agree with, then revise your proposal and meet again.",
            ],
          },
        ],
      },
      {
        id: "tips",
        heading: "Tips for a better first run",
        blocks: [
          {
            t: "ul",
            items: [
              "Include numbers: price, costs, customers spoken to, team, timeline. Scores move on evidence.",
              "Say what you have not done yet. Honest gaps get better advice than hidden ones.",
              "Use Participant mode to answer questions live. Your answers can move the scores.",
              "Keep the first entry short and revise it, rather than polishing before the first meeting.",
            ],
          },
          {
            t: "p",
            text: "Next, read [Entries and proposals](/docs/entries) and [Board meetings](/docs/meetings).",
          },
        ],
      },
    ],
  },
  {
    slug: "founder-card",
    title: "Onboarding and your Founder Card",
    group: "Getting started",
    summary: "Five questions tune the board to you and create your Founder Card.",
    sections: [
      {
        id: "card-page",
        heading: "Your card page",
        blocks: [
          {
            t: "p",
            text: "Open **Founder Card** in the sidebar to see your card. Tilt it, flip it for the back, and download either side as a PNG. Rarity (Common, Rare, Epic, Legendary) rises with meetings held and commitments kept, and badges appear on the back.",
          },
        ],
      },
      {
        id: "onboarding",
        heading: "Onboarding",
        blocks: [
          {
            t: "p",
            text: "New accounts land on a one-screen onboarding. It takes about 30 seconds and only name and stage are required.",
          },
          {
            t: "table",
            head: ["Question", "What it does"],
            rows: [
              ["Your name", "How the board addresses you"],
              ["Stage", "Idea, MVP, Early revenue, Growth or Established. Sets how demanding seats are about evidence"],
              ["Sector", "SaaS, Fintech, Health, Education, E-commerce, Other and more"],
              ["Team", "Which roles you already cover: Tech, Sales, Finance, Legal, Marketing, Design. Missing roles bring in stronger seats for them"],
              ["Feedback style", "Mentor, Balanced or Shark Tank"],
            ],
          },
        ],
      },
      {
        id: "strictness",
        heading: "Feedback styles",
        blocks: [
          {
            t: "ul",
            items: [
              "**Mentor.** Supportive, explains why, suggests how to fix.",
              "**Balanced.** Direct and fair. The default.",
              "**Shark Tank.** Harsh and without padding. Good for pitch practice.",
            ],
          },
          {
            t: "p",
            text: "You can override the style for any single entry when you create it.",
          },
        ],
      },
      {
        id: "the-card",
        heading: "Your Founder Card",
        blocks: [
          {
            t: "p",
            text: "After onboarding the board drafts a Founder Card: an archetype, a signature move, six stat bars, your strengths, and blind spots. Blind spots are labelled as hypotheses, because they are the board's reading of you from a few answers.",
          },
          {
            t: "ul",
            items: [
              "Remove any strength or blind spot you disagree with using the x next to it.",
              "Choose Redraft to generate a new card.",
              "Choose Looks good to save it. If drafting fails, Continue without card saves your profile anyway.",
            ],
          },
          {
            t: "p",
            text: "Everything on the card is used as context in meetings, so correcting it makes the board more useful. Edit it any time on the [Profile page](/docs/settings).",
          },
        ],
      },
    ],
  },
];
