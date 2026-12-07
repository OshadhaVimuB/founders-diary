import type { Doc } from "./types";

export const refDocs: Doc[] = [
  {
    slug: "scoring",
    title: "How scoring works",
    group: "Reference",
    summary: "The six dimensions, how seat scores combine, and how the overall score is weighted.",
    sections: [
      {
        id: "dimensions",
        heading: "Six dimensions",
        blocks: [
          {
            t: "table",
            head: ["Dimension", "Asks"],
            rows: [
              ["Market", "Is there a real, reachable customer with a real need?"],
              ["Feasibility", "Can it be built and delivered with the resources you have?"],
              ["Financials", "Do the costs, pricing and runway work?"],
              ["Risk", "How exposed is it legally, technically and commercially? Higher means safer"],
              ["Execution", "Can this team carry out the plan?"],
              ["Originality", "Is it different enough to win against alternatives?"],
            ],
          },
          {
            t: "p",
            text: "Each seat scores every dimension from 0 to 100 after reading your proposal. They rescore if you give them new information during the debate.",
          },
        ],
      },
      {
        id: "combining",
        heading: "Combining seats",
        blocks: [
          {
            t: "p",
            text: "The board score for a dimension is a weighted average of the seats. Seats count more on what they know best, for example the CFO counts double on Financials and Legal counts double on Risk. Unlisted seats count once.",
          },
        ],
      },
      {
        id: "overall",
        heading: "The overall score",
        blocks: [
          {
            t: "p",
            text: "The overall score weights the six board scores by category, because what matters depends on the idea.",
          },
          {
            t: "table",
            head: ["Category", "Market", "Feasibility", "Financials", "Risk", "Execution", "Originality"],
            rows: [
              ["SaaS", "25%", "20%", "20%", "15%", "10%", "10%"],
              ["Marketplace", "30%", "15%", "20%", "15%", "10%", "10%"],
              ["Social impact", "20%", "20%", "15%", "15%", "20%", "10%"],
              ["Hardware", "20%", "25%", "20%", "15%", "15%", "5%"],
              ["Internal project", "10%", "30%", "20%", "15%", "20%", "5%"],
              ["Other", "20%", "20%", "20%", "15%", "15%", "10%"],
            ],
          },
        ],
      },
      {
        id: "reading",
        heading: "Reading the numbers",
        blocks: [
          {
            t: "ul",
            items: [
              "Treat scores as a comparison with your own earlier versions, not as a grade against other founders.",
              "A large gap between seats on one dimension is the most useful thing on the page.",
              "Scores rise with evidence: customers who paid, quotes, costs you measured. Better wording alone moves them a little.",
              "Scores vary a little between meetings of the same text, because the models are not deterministic. Look at trends, not single points.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "settings",
    title: "Settings, profile and your data",
    group: "Reference",
    summary: "Edit your profile, change preferences, and delete what you no longer want stored.",
    sections: [
      {
        id: "account-menu",
        heading: "The account menu",
        blocks: [
          {
            t: "p",
            text: "Click your name at the bottom of the sidebar to open Profile, Settings and Sign out.",
          },
        ],
      },
      {
        id: "profile",
        heading: "Profile",
        blocks: [
          {
            t: "p",
            text: "Your Founder Card, details about you, your work and your goals. Everything here is context for the board, so keep it current. Changing it does not change old reports.",
          },
        ],
      },
      {
        id: "settings",
        heading: "Settings",
        blocks: [
          {
            t: "ul",
            items: [
              "**Detail level.** Quick summary or Deep analysis.",
              "**Language.** Plain language or industry jargon.",
              "**Email.** Shown for reference.",
              "**Theme.** Switch light and dark with the toggle in the website header. The app follows your choice.",
            ],
          },
        ],
      },
      {
        id: "deleting",
        heading: "Deleting data",
        blocks: [
          {
            t: "table",
            head: ["To remove", "Do this"],
            rows: [
              ["One entry and everything linked to it", "Delete it from the entry page and confirm. Versions, meetings, reports, commitments, learned rules and memory go with it"],
              ["Your profile and Founder Card", "Settings, then Delete profile, and confirm on the page"],
              ["Your whole account", "Email us from your sign-up address. See [contact](/contact)"],
            ],
          },
          {
            t: "note",
            title: "Deleting is permanent.",
            text: "There is no undo, so download anything you want to keep first.",
          },
        ],
      },
    ],
  },
  {
    slug: "limits",
    title: "Limits and supported files",
    group: "Reference",
    summary: "What you can upload and how much you can do in a day.",
    sections: [
      {
        id: "limits",
        heading: "Limits",
        blocks: [
          {
            t: "table",
            head: ["Limit", "Value"],
            rows: [
              ["Board meetings per day", "15"],
              ["Your messages per meeting", "8"],
              ["File size", "10 MB"],
              ["File types", "PDF, DOCX, or pasted text"],
              ["Proposal text", "About 120,000 characters"],
              ["Message length", "1,200 characters"],
            ],
          },
          {
            t: "p",
            text: "The daily meeting count resets each day. Limits may change during beta, and we will say so in the app.",
          },
        ],
      },
      {
        id: "files",
        heading: "Supported files",
        blocks: [
          {
            t: "ul",
            items: [
              "PDFs need selectable text. Scans and images of text cannot be read.",
              "Word files must be .docx. Save older .doc files as .docx.",
              "Slide decks are not supported yet. Export notes or paste the text.",
              "Tables and images inside files may not carry over. Put key numbers in plain text.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "troubleshooting",
    title: "Troubleshooting",
    group: "Reference",
    summary: "Fixes for the most common problems.",
    sections: [
      {
        id: "upload",
        heading: "My file will not upload",
        blocks: [
          {
            t: "ul",
            items: [
              "Check it is a PDF or .docx and under 10 MB.",
              "If extraction fails, the file may be a scan. Paste the text instead.",
              "Try again after a refresh if the connection dropped.",
            ],
          },
        ],
      },
      {
        id: "stuck",
        heading: "The meeting seems stuck",
        blocks: [
          {
            t: "ul",
            items: [
              "A seat can take a minute to write a long answer. The typing indicator shows who is working.",
              "Check the header: a meeting that is Paused waits until you choose Resume.",
              "Refresh the page. The meeting keeps running without you, and the room reloads where it is.",
              "If it shows Stopped, start a new meeting from the entry page.",
            ],
          },
        ],
      },
      {
        id: "daily-limit",
        heading: "I hit the daily limit",
        blocks: [
          {
            t: "p",
            text: "You can hold 15 meetings a day. Use the time to revise your proposal, then come back tomorrow.",
          },
        ],
      },
      {
        id: "no-report",
        heading: "There is no report",
        blocks: [
          {
            t: "p",
            text: "A report is created when the chair finishes. If the meeting stopped early, no report exists for it. Hold the meeting again.",
          },
        ],
      },
      {
        id: "scores-differ",
        heading: "Scores changed with the same text",
        blocks: [
          {
            t: "p",
            text: "AI output varies a little from run to run. Differences of a few points are normal. Look for consistent themes across meetings.",
          },
        ],
      },
      {
        id: "sign-in",
        heading: "I cannot sign in",
        blocks: [
          {
            t: "ul",
            items: [
              "Use Forgot password on the [login page](/login).",
              "Check that the confirmation code from sign-up was entered.",
              "Make sure cookies are allowed for this site.",
            ],
          },
          {
            t: "p",
            text: "Still stuck? [Contact us](/contact) with what you saw.",
          },
        ],
      },
    ],
  },
  {
    slug: "faq",
    title: "FAQ",
    group: "Reference",
    summary: "Quick answers to common questions.",
    sections: [
      {
        id: "privacy",
        heading: "Privacy and safety",
        blocks: [
          { t: "h3", text: "Is my proposal private?" },
          {
            t: "p",
            text: "Yes. Only you can see it. You can delete any entry, or everything, at any time. See the [privacy policy](/privacy).",
          },
          { t: "h3", text: "Do you train AI on my proposals?" },
          {
            t: "p",
            text: "No. Proposals are processed on Amazon Bedrock, which does not use inputs or outputs to train its base models.",
          },
          { t: "h3", text: "Is this legal or financial advice?" },
          {
            t: "p",
            text: "No. It is structured guidance to help you think. Talk to a qualified professional for legal or financial decisions.",
          },
        ],
      },
      {
        id: "product",
        heading: "The product",
        blocks: [
          { t: "h3", text: "How is it different from asking a chatbot?" },
          {
            t: "p",
            text: "Several seats with different agendas debate your proposal, every finding links to your own words, the board remembers past entries, and it learns from your ratings.",
          },
          { t: "h3", text: "Can I add my own seats?" },
          {
            t: "p",
            text: "Not yet. Custom seats are planned. Today you choose from the default and category seats.",
          },
          { t: "h3", text: "Can I export a report?" },
          {
            t: "p",
            text: "PDF export is planned. For now, the report page is the record.",
          },
          { t: "h3", text: "What does it cost?" },
          {
            t: "p",
            text: "It is free during beta. See [pricing](/pricing) for the plans we intend to offer.",
          },
        ],
      },
    ],
  },
  {
    slug: "glossary",
    title: "Glossary",
    group: "Reference",
    summary: "Terms used across the product.",
    sections: [
      {
        id: "terms",
        heading: "Terms",
        blocks: [
          {
            t: "table",
            head: ["Term", "Meaning"],
            rows: [
              ["Entry", "One idea or proposal and all its versions, meetings and reports"],
              ["Version", "A saved copy of the proposal text at a point in time"],
              ["Seat", "One AI board member with a role and agenda"],
              ["Chair", "The role that sums up the debate and writes the verdict. Also a meeting mode where you steer"],
              ["Gap check", "Questions about what your proposal is missing, asked before the meeting"],
              ["Dissent map", "The dimensions where seats disagree most"],
              ["Finding", "A strength, weakness, opportunity or threat in the report"],
              ["Cited", "A finding linked to a specific line of your proposal"],
              ["Commitment", "Something you promised to do, tracked in your diary"],
              ["Learned rule", "A correction a seat remembers after you rate a finding Wrong"],
              ["Embedding", "A numeric fingerprint of a summary, used to find related memories"],
              ["Founder Card", "Your archetype, strengths and blind spots, used as context"],
            ],
          },
        ],
      },
    ],
  },
];
