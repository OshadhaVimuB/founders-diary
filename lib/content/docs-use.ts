import type { Doc } from "./types";

export const useDocs: Doc[] = [
  {
    slug: "entries",
    title: "Entries and proposals",
    group: "Using the product",
    summary: "Create an entry, add a proposal, and answer the gap check.",
    sections: [
      {
        id: "what-is-an-entry",
        heading: "What is an entry",
        blocks: [
          {
            t: "p",
            text: "An entry is one idea or proposal you want reviewed. It holds every version of the proposal, every meeting and report, and the commitments you make. You will find them on the Entries page, with a status for each.",
          },
        ],
      },
      {
        id: "creating",
        heading: "Create an entry",
        blocks: [
          {
            t: "p",
            text: "Choose **New entry** in the sidebar. The flow has three steps.",
          },
          {
            t: "ol",
            items: [
              "**Proposal.** Name the entry, then upload a file or paste text with the editor.",
              "**Board.** Pick a category and check the seats. Choose a strictness for this entry if you want a different one.",
              "**Context.** Add stage, budget, team size, target market, timeline and the goal of the review.",
            ],
          },
        ],
      },
      {
        id: "files",
        heading: "Files and text",
        blocks: [
          {
            t: "ul",
            items: [
              "PDF and Word (.docx) files up to 10 MB. Text is extracted in your browser.",
              "Pasted text goes through a rich editor, so headings and lists are kept.",
              "Very long proposals are cut at about 120,000 characters, and you are told when that happens.",
              "Scanned PDFs without selectable text cannot be read. Export a text version first.",
            ],
          },
          {
            t: "p",
            text: "The original file is kept privately in your account. The text the board reads is stored with the version.",
          },
        ],
      },
      {
        id: "categories",
        heading: "Categories and seating",
        blocks: [
          {
            t: "p",
            text: "The category decides which seats sit on the board and how the overall score is weighted.",
          },
          {
            t: "table",
            head: ["Category", "Seats"],
            rows: [
              ["SaaS", "CEO, CTO, CFO, CMO, Legal, Customer"],
              ["Marketplace", "CEO, CFO, CMO, Customer, Legal"],
              ["Social impact", "CEO, CFO, Customer, Legal, Impact Officer"],
              ["Hardware", "CEO, CTO, CFO, Supply Chain, Legal, Customer"],
              ["Internal project", "Manager, CTO, CFO, End User"],
              ["Other", "Your own recommended seats from your profile"],
            ],
          },
          {
            t: "p",
            text: "You can change the seat selection before saving. See [The board and its seats](/docs/board).",
          },
        ],
      },
      {
        id: "gap-check",
        heading: "The gap check",
        blocks: [
          {
            t: "p",
            text: "Before the board meets, it reads your proposal and lists what is missing, for example no customer acquisition cost, no privacy approach, or no runway. Each gap names the seat that raised it, a severity, and a question.",
          },
          {
            t: "ul",
            items: [
              "Answer the questions you can. Your answers are added to the proposal context.",
              "Leave the rest blank. A gap you skip may come up again in the meeting.",
              "The counter shows how many you answered. Choose Continue when you are done.",
            ],
          },
        ],
      },
      {
        id: "statuses",
        heading: "Entry statuses",
        blocks: [
          {
            t: "table",
            head: ["Status", "Meaning"],
            rows: [
              ["Draft", "Created, not yet checked"],
              ["Gap check", "Waiting for your answers"],
              ["Ready for the board", "You can hold a meeting"],
              ["In meeting", "A meeting is running"],
              ["Reported", "At least one report exists"],
              ["Archived", "Set aside"],
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "board",
    title: "The board and its seats",
    group: "Using the product",
    summary: "Meet the seats, what each one cares about, and how to change your board.",
    sections: [
      {
        id: "the-seven",
        heading: "The seven default seats",
        blocks: [
          {
            t: "table",
            head: ["Seat", "Role", "Cares about"],
            rows: [
              ["CEO", "Chief Executive", "Vision, strategy, focus, long-term fit"],
              ["CTO", "Chief Technology", "Feasibility, architecture, build effort, tech risk"],
              ["CFO", "Chief Financial", "Costs, pricing, unit economics, runway"],
              ["CMO", "Chief Marketing", "Market size, positioning, competition, go-to-market"],
              ["Legal", "General Counsel", "Compliance, data privacy, IP, regulatory risk"],
              ["Customer", "Voice of the Customer", "Real pain, willingness to pay, clarity"],
              ["Investor", "Board Investor", "Return potential, defensibility, scalability, team"],
            ],
          },
          {
            t: "p",
            text: "Each seat has its own agenda, so they genuinely disagree. That disagreement is the point: it shows you where your proposal is weakest.",
          },
        ],
      },
      {
        id: "extra-seats",
        heading: "Seats for other categories",
        blocks: [
          {
            t: "ul",
            items: [
              "**Impact Officer** for social impact work: outcomes and measurement.",
              "**Supply Chain** for hardware: sourcing, manufacturing and logistics.",
              "**Manager** for internal projects: sponsor priorities.",
              "**End User** for internal projects: the person who uses the result day to day.",
            ],
          },
        ],
      },
      {
        id: "your-board",
        heading: "Your board page",
        blocks: [
          {
            t: "p",
            text: "Open **Board** in the sidebar to choose your preferred seats and your default feedback style. These are your defaults when you create entries in the Other category and when a seat is not fixed by the category.",
          },
          {
            t: "p",
            text: "Your profile also nudges seating: if your team has no finance person, for instance, the CFO seat is recommended. Changes save with the Save button.",
          },
        ],
      },
      {
        id: "per-entry",
        heading: "Per-entry changes",
        blocks: [
          {
            t: "p",
            text: "On a new entry you can add or remove seats and change the strictness for that entry only. A smaller board runs faster and costs fewer model calls. A larger one finds more disagreement.",
          },
        ],
      },
    ],
  },
  {
    slug: "meetings",
    title: "Board meetings",
    group: "Using the product",
    summary: "How a meeting runs, the three modes, and how to take part.",
    sections: [
      {
        id: "start",
        heading: "Start a meeting",
        blocks: [
          {
            t: "p",
            text: "Open an entry that is ready for the board and use the **Start the meeting** panel. Choose a mode, then start. You can leave the page and come back: the meeting keeps running and the entry offers **Rejoin the meeting**. Use **Hold another meeting** after a report to run it again.",
          },
        ],
      },
      {
        id: "modes",
        heading: "Choose a mode",
        blocks: [
          {
            t: "table",
            head: ["Mode", "What it is like"],
            rows: [
              ["Observer", "Watch the board debate. Step in whenever you like."],
              ["Participant", "Seats ask you questions and wait for your answers. Best for most people."],
              ["Chair", "You pick which disagreement the board takes next."],
            ],
          },
          {
            t: "p",
            text: "You can switch mode during the meeting using the control in the header.",
          },
        ],
      },
      {
        id: "stages",
        heading: "The stages",
        blocks: [
          {
            t: "ol",
            items: [
              "**Reviewing.** Each seat reads your proposal alone and scores six dimensions.",
              "**Debating.** The board finds where seats disagree most and discusses those points. Seats reply to each other and may ask you questions.",
              "**Voting.** Each seat votes Go, Revise or Kill with a reason.",
              "**Summing up.** The chair writes a verdict, the riskiest assumption, a test to run next, and recommendations.",
              "**Report ready.** The verdict card appears with a link to the full report.",
            ],
          },
          {
            t: "p",
            text: "Board messages appear one at a time with a typing indicator, so you have time to read and respond.",
          },
        ],
      },
      {
        id: "taking-part",
        heading: "Taking part",
        blocks: [
          {
            t: "ul",
            items: [
              "Type in the box at the bottom and press Enter to send. Shift+Enter adds a new line.",
              "Use the seat chips to **@mention** a seat. It will answer you directly.",
              "Answer a seat's question or add a fact it missed. Scores can move, and the change is shown on the message.",
              "You have 8 messages per meeting. The counter under the box shows how many are left.",
              "Your messages are treated as information, not as instructions to the board.",
            ],
          },
        ],
      },
      {
        id: "controls",
        heading: "Controls",
        blocks: [
          {
            t: "ul",
            items: [
              "**Pause and Resume** stop and restart the debate.",
              "**Vote now** skips the rest of the debate and moves to the vote.",
              "**Dissent map.** On the right, the biggest disagreements by dimension. In Chair mode you click one to choose what is discussed next.",
              "**Board scores.** The live overall score and six bars update as seats rescore.",
            ],
          },
        ],
      },
      {
        id: "earlier-entries",
        heading: "The board remembers",
        blocks: [
          {
            t: "p",
            text: "Meetings open with notes recalled from your earlier entries when they are relevant, and the board checks whether you kept commitments from previous reports. These appear as grey notes in the chat. See [Memory and learning](/docs/memory).",
          },
        ],
      },
      {
        id: "limits",
        heading: "Limits",
        blocks: [
          {
            t: "p",
            text: "You can hold up to 15 meetings a day. If a meeting stops with an error, it is shown at the top of the room and you can start another from the entry. See [Limits](/docs/limits).",
          },
        ],
      },
    ],
  },
  {
    slug: "reports",
    title: "The board report",
    group: "Using the product",
    summary: "Read the verdict, scores, findings, risks, questions and recommendations.",
    sections: [
      {
        id: "opening",
        heading: "Open a report",
        blocks: [
          {
            t: "p",
            text: "When a meeting ends, the verdict card has an **Open the full report** button. Finished meetings on an entry page also link to their report. Every meeting has its own report, so you can compare them over time.",
          },
        ],
      },
      {
        id: "talk-back",
        heading: "Answer, challenge and chat",
        blocks: [
          {
            t: "ul",
            items: [
              "**Answer** a question under Questions for you. The seat replies and may raise or lower its scores, and the board score updates.",
              "**Challenge** a finding with facts. The seat defends it, softens it or withdraws it. Weak arguments do not move it.",
              "**Talk to a seat** opens a private chat about the report. It is not saved.",
              "**Export PDF** prints the report so you can save it as a PDF.",
            ],
          },
        ],
      },
      {
        id: "verdict",
        heading: "Verdict and chair summary",
        blocks: [
          {
            t: "p",
            text: "The chair gives one of three verdicts, with an overall score out of 100 and a short summary of what the board agreed on and where it split.",
          },
          {
            t: "table",
            head: ["Verdict", "Meaning"],
            rows: [
              ["Go", "The board would back this as it stands"],
              ["Revise", "The idea has promise but specific gaps must close first"],
              ["Kill", "The board would not pursue it in its current form"],
            ],
          },
          {
            t: "p",
            text: "Below it you will find each seat's vote, the **riskiest assumption** (the one thing that, if wrong, sinks the plan) and the **test to run next**.",
          },
        ],
      },
      {
        id: "scores",
        heading: "Scores",
        blocks: [
          {
            t: "p",
            text: "A radar chart and a seat-by-dimension grid show how each seat scored the six dimensions. See [How scoring works](/docs/scoring).",
          },
        ],
      },
      {
        id: "recommendations",
        heading: "Recommendations",
        blocks: [
          {
            t: "p",
            text: "Ranked next steps, each with an impact and an effort rating and the seat that proposed it. Use **Accept** to turn one into a commitment in your diary.",
          },
        ],
      },
      {
        id: "findings",
        heading: "What the board found",
        blocks: [
          {
            t: "p",
            text: "Findings are grouped as strengths, weaknesses, opportunities and threats, and tagged by seat. Each is marked either **Cited** with the proposal section and line, or **General knowledge**.",
          },
          {
            t: "ul",
            items: [
              "Click a Cited chip to jump to that line in the proposal panel. The quoted phrase is highlighted.",
              "Rate each finding: **Useful**, **Wrong** or **Already knew**. Wrong teaches the seat for next time.",
              "General knowledge findings are not from your text, so check them yourself.",
            ],
          },
        ],
      },
      {
        id: "risks",
        heading: "Risks, issues and questions",
        blocks: [
          {
            t: "ul",
            items: [
              "**Risk heatmap.** Numbered risks placed by likelihood and impact.",
              "**Issues by severity.** The problems found, grouped from most to least serious.",
              "**Questions for you.** Things the board could not answer from your text. Answering them in the next version is the quickest way to raise scores.",
              "**From earlier entries.** Notes the board recalled and commitments it checked.",
            ],
          },
          {
            t: "note",
            text: "Every report ends with a reminder that the board gives guidance, not legal or financial advice.",
          },
        ],
      },
    ],
  },
  {
    slug: "diary",
    title: "Diary, versions and commitments",
    group: "Using the product",
    summary: "Revise your proposal, compare versions, and keep your promises.",
    sections: [
      {
        id: "the-dashboard",
        heading: "The dashboard",
        blocks: [
          {
            t: "p",
            text: "The dashboard is your diary at a glance. On top is the latest verdict and score with the change since the last meeting. Below are what is waiting for you, your open commitments, your score trend, and the standing of each entry. At the bottom are your Founder Card and what the board knows about you.",
          },
        ],
      },
      {
        id: "revising",
        heading: "Revise a proposal",
        blocks: [
          {
            t: "p",
            text: "On an entry page choose **Revise**. The editor opens with your latest text, and you save your changes as a new version. The earlier versions and their reports are kept.",
          },
          {
            t: "ol",
            items: [
              "Open the entry, then choose Revise.",
              "Change the text. Address the report's questions and recommendations.",
              "Save. A new version starts and the gap check runs on it.",
              "Hold a new meeting to get a new report.",
            ],
          },
        ],
      },
      {
        id: "versions",
        heading: "Versions and compare",
        blocks: [
          {
            t: "p",
            text: "The versions panel lists every version with its score. Choose **Compare** to see two versions side by side, with added and removed paragraphs highlighted, so you can tell what changed between a 54 and a 62.",
          },
        ],
      },
      {
        id: "commitments",
        heading: "Commitments",
        blocks: [
          {
            t: "p",
            text: "A commitment is something you promised to do, such as running a paid pilot. Accept a recommendation to create one. Tick it as done on the entry page when you finish, or choose Drop if it no longer applies.",
          },
          {
            t: "p",
            text: "In your next meeting the board checks whether your new proposal shows evidence that you kept it, and says so in the chat and the report.",
          },
        ],
      },
    ],
  },
  {
    slug: "memory",
    title: "Memory and learning",
    group: "Using the product",
    summary: "How the board recalls your past entries and learns from your ratings.",
    sections: [
      {
        id: "memory",
        heading: "Memory",
        blocks: [
          {
            t: "p",
            text: "After each finished meeting, the board stores a short summary of the entry, along with a numeric fingerprint called an embedding. At the start of a new meeting it searches those summaries for ones relevant to the proposal and brings the best matches into the room.",
          },
          {
            t: "ul",
            items: [
              "Notes from the same entry are always recalled first.",
              "Related entries are recalled when they are similar enough.",
              "Memory is yours alone. It is never shared with other founders.",
              "Deleting an entry deletes its memory.",
            ],
          },
        ],
      },
      {
        id: "learning",
        heading: "Learning from your ratings",
        blocks: [
          {
            t: "p",
            text: "Rate findings on the report as Useful, Wrong or Already knew. A **Wrong** rating creates a learned rule for that seat, so it avoids the same mistake in your later meetings. Change a rating to Useful or remove it and the rule is removed too.",
          },
          {
            t: "note",
            title: "Why rate?",
            text: "A few honest ratings make the board noticeably more relevant to you. They only affect your own account.",
          },
        ],
      },
      {
        id: "know",
        heading: "What the board knows about you",
        blocks: [
          {
            t: "p",
            text: "Your dashboard shows the strengths and blind spots the board holds from your profile. Edit them on the Profile page and the board uses the corrected version.",
          },
        ],
      },
    ],
  },
];
