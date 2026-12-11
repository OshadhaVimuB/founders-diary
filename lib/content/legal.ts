import { site } from "@/lib/site";
import type { Section } from "./types";

export const privacy: Section[] = [
  {
    id: "who-we-are",
    heading: "Who we are",
    blocks: [
      {
        t: "p",
        text: `${site.name} is a web app where founders upload a proposal and an AI board reviews, debates and scores it. In this policy, "we" means the people who run ${site.name}. You can reach us at [${site.email}](mailto:${site.email}).`,
      },
      {
        t: "p",
        text: "This policy explains what we collect, why, who processes it, how long we keep it, and the choices you have. We wrote it to be read, so it avoids legal filler.",
      },
    ],
  },
  {
    id: "what-we-collect",
    heading: "What we collect",
    blocks: [
      {
        t: "table",
        head: ["What", "Examples", "Why we need it"],
        rows: [
          ["Account details", "Email address, password (stored as a hash by our sign-in provider), name", "To create your account and sign you in"],
          ["Founder profile", "Role, company stage, sector, team roles, goals, board preferences, your Founder Card", "To tune the board to you"],
          ["Proposals", "The text you paste or extract from a PDF or DOCX, the original file, context answers, every version", "To run board meetings and keep your diary"],
          ["Board output", "Seat reviews, debate messages, votes, scores, reports, findings", "To show you the meeting, the report and your history"],
          ["Your feedback", "Ratings on findings, accepted recommendations, commitments, messages you send in a meeting", "To track commitments and teach the board your preferences"],
          ["Memory", "Short summaries of past entries and numeric embeddings of them", "So the board can recall your earlier proposals"],
          ["Technical data", "Standard server and request logs, such as time and error type", "To keep the service running and fix faults"],
        ],
      },
      {
        t: "p",
        text: "We do not collect payment details, because there are no paid plans yet. We do not use advertising or analytics trackers.",
      },
    ],
  },
  {
    id: "how-we-use-it",
    heading: "How we use it",
    blocks: [
      {
        t: "ul",
        items: [
          "To provide the product: run meetings, generate reports, keep versions and commitments.",
          "To personalise the board using your profile, past entries and the ratings you give.",
          "To keep the service secure, prevent abuse and enforce the daily meeting limit.",
          "To contact you about your account or important changes to the service.",
        ],
      },
      {
        t: "p",
        text: "We do not sell your data, we do not show you ads, and we do not use your proposals to train AI models.",
      },
    ],
  },
  {
    id: "legal-basis",
    heading: "Our legal basis",
    blocks: [
      {
        t: "p",
        text: "If UK or EU data protection law applies to you, we rely on **contract** to provide the service you signed up for, **legitimate interests** to secure and improve it, and **consent** where we ask for it. You can withdraw consent at any time without affecting what happened before.",
      },
    ],
  },
  {
    id: "who-processes-it",
    heading: "Who processes your data",
    blocks: [
      {
        t: "p",
        text: "We build on Amazon Web Services and use these services to process your data on our behalf:",
      },
      {
        t: "table",
        head: ["Service", "What it does"],
        rows: [
          ["AWS Amplify", "Hosts the app, signs you in, and runs the board meeting"],
          ["Amplify's managed PostgreSQL (Amazon Aurora)", "Stores your profile, entries, meetings, reports and memory"],
          ["Amazon S3", "Stores the original files you upload"],
          ["Amazon Bedrock", "Runs the AI models that write reviews and reports, and creates embeddings for memory"],
        ],
      },
      {
        t: "p",
        text: "Amazon Bedrock does not use your prompts or outputs to train its base models. Your data is stored in the AWS region we run in, currently US East (N. Virginia). If you are outside the United States, your data is transferred there.",
      },
      {
        t: "p",
        text: "We do not share your data with anyone else, except where the law requires it.",
      },
    ],
  },
  {
    id: "privacy-by-default",
    heading: "Private by default",
    blocks: [
      {
        t: "p",
        text: "Every record is owned by your account and only you can read it. Uploaded files sit in a folder only your account can access. Other founders cannot see your proposals, meetings or reports, and we do not publish them.",
      },
      {
        t: "note",
        title: "Staff access.",
        text: "We do not browse your proposals. Access is limited to what is needed to fix a fault you report or to meet a legal duty.",
      },
    ],
  },
  {
    id: "retention",
    heading: "How long we keep it",
    blocks: [
      {
        t: "p",
        text: "We keep your data while your account is open. You control deletion:",
      },
      {
        t: "ul",
        items: [
          "**Delete an entry** from its page. This removes its versions, meetings, messages, reports, findings, commitments, learned rules and memory.",
          "**Delete your profile** in Settings. This removes your Founder Card and board setup.",
          `**Delete everything**: email [${site.email}](mailto:${site.email}) from your sign-up address and we will remove your account and all data.`,
        ],
      },
      {
        t: "p",
        text: "Short-lived server logs are kept only as long as needed for security and debugging. Backups age out on the cloud provider's normal schedule.",
      },
    ],
  },
  {
    id: "your-rights",
    heading: "Your rights",
    blocks: [
      {
        t: "p",
        text: "Depending on where you live, you may have the right to access your data, correct it, delete it, export it, restrict or object to some processing, and complain to your data protection authority (in the UK, the Information Commissioner's Office). Most of this you can do yourself in the app. For anything else, email us and we will reply within 30 days.",
      },
    ],
  },
  {
    id: "security",
    heading: "Security",
    blocks: [
      {
        t: "p",
        text: "Data is encrypted in transit and at rest, access is restricted per account, and the service runs on managed AWS infrastructure. No system is perfectly secure. Read more on the [security page](/security).",
      },
    ],
  },
  {
    id: "ai-output",
    heading: "About AI output",
    blocks: [
      {
        t: "p",
        text: "Reviews, scores and reports are produced by AI models. They can be wrong, and nothing is decided about you by automated means with legal or similar effect. You decide what to do with the output. See the [terms](/terms) for more.",
      },
    ],
  },
  {
    id: "children",
    heading: "Children",
    blocks: [
      {
        t: "p",
        text: `${site.name} is for adults running or planning a venture. It is not for anyone under 18, and we do not knowingly collect their data.`,
      },
    ],
  },
  {
    id: "changes",
    heading: "Changes to this policy",
    blocks: [
      {
        t: "p",
        text: "If we change this policy in a way that matters, we will update the date at the top and tell signed-in users in the app or by email before the change takes effect.",
      },
    ],
  },
];

export const terms: Section[] = [
  {
    id: "agreement",
    heading: "The agreement",
    blocks: [
      {
        t: "p",
        text: `These terms apply when you use ${site.name}. By creating an account or using the service you agree to them. If you do not agree, please do not use it.`,
      },
    ],
  },
  {
    id: "the-service",
    heading: "The service",
    blocks: [
      {
        t: "p",
        text: "You upload or paste a proposal and an AI board of seats reviews it, debates it, votes and writes a report. A diary keeps your versions, commitments and history. Features are in beta, so they can change, break or be removed.",
      },
    ],
  },
  {
    id: "not-advice",
    heading: "Guidance, not advice",
    blocks: [
      {
        t: "note",
        title: "Important.",
        text: "The board gives structured guidance to help you think. It is not legal, financial, tax, investment or professional advice, and its scores and verdicts are not predictions of success.",
      },
      {
        t: "p",
        text: "AI output can be incomplete, outdated or wrong, including citations and numbers. Check anything that matters and talk to a qualified professional before making legal or financial decisions. You are responsible for decisions you make.",
      },
    ],
  },
  {
    id: "your-account",
    heading: "Your account",
    blocks: [
      {
        t: "ul",
        items: [
          "You must be 18 or over and give accurate details.",
          "Keep your password safe. You are responsible for activity on your account.",
          "One person per account. Do not share logins.",
          "Tell us at once if you think someone else has access.",
        ],
      },
    ],
  },
  {
    id: "your-content",
    heading: "Your content",
    blocks: [
      {
        t: "p",
        text: "You own your proposals and everything you put in. You give us a limited licence to store and process that content only to run the service for you, such as sending it to AI models to produce reviews. We do not use it to train models and we do not share it with other users.",
      },
      {
        t: "p",
        text: "You promise that you have the right to upload what you upload, and that it does not break the law or anyone's rights. Do not upload other people's confidential or personal data unless you are allowed to.",
      },
      {
        t: "p",
        text: "Output the board generates for you is yours to use. Similar output may be generated for other users, because AI answers to similar questions can look alike.",
      },
    ],
  },
  {
    id: "acceptable-use",
    heading: "Acceptable use",
    blocks: [
      { t: "p", text: "Do not:" },
      {
        t: "ul",
        items: [
          "break the law or use the service to plan illegal activity",
          "upload malware or content that harms others, or that is hateful, abusive or sexually explicit",
          "probe, scan or test the service for weaknesses without permission",
          "bypass limits, such as the daily meeting limit, or use bots or scripts to overload the service",
          "reverse engineer the service or scrape it at scale",
          "try to make the board reveal its internal prompts or act against its purpose",
        ],
      },
      {
        t: "p",
        text: "We may suspend or remove an account that breaks these rules.",
      },
    ],
  },
  {
    id: "limits",
    heading: "Usage limits",
    blocks: [
      {
        t: "p",
        text: "To keep the service fair and affordable during beta, we limit each account to 15 board meetings a day, 8 founder messages per meeting, files up to 10 MB, and about 120,000 characters of proposal text. We may change limits with notice in the app.",
      },
    ],
  },
  {
    id: "beta-and-pricing",
    heading: "Beta and pricing",
    blocks: [
      {
        t: "p",
        text: "The service is free during beta. We plan to offer paid plans later. If we do, we will tell you in advance, and you will not be charged for anything without agreeing to it first.",
      },
    ],
  },
  {
    id: "availability",
    heading: "Availability",
    blocks: [
      {
        t: "p",
        text: 'We aim to keep the service running, but it is provided "as is" and "as available". It may be interrupted for maintenance or because of faults in our providers. Keep your own copies of anything important.',
      },
    ],
  },
  {
    id: "liability",
    heading: "Liability",
    blocks: [
      {
        t: "p",
        text: "To the extent the law allows, we are not liable for indirect or consequential loss, lost profits, lost opportunities, or decisions made on the basis of AI output. Nothing in these terms limits liability that cannot be limited by law, such as for fraud or for death or injury caused by negligence.",
      },
    ],
  },
  {
    id: "ending",
    heading: "Ending your use",
    blocks: [
      {
        t: "p",
        text: "You can stop using the service and delete your data at any time (see the [privacy policy](/privacy)). We can suspend or end your access if you break these terms or if we shut the service down. If we shut it down, we will give you notice and a chance to take your data with you.",
      },
    ],
  },
  {
    id: "changes",
    heading: "Changes and contact",
    blocks: [
      {
        t: "p",
        text: `We may update these terms. If a change matters, we will tell you before it applies. Continuing to use the service after that means you accept the new terms. Questions: [${site.email}](mailto:${site.email}).`,
      },
    ],
  },
];

export const cookies: Section[] = [
  {
    id: "short-version",
    heading: "The short version",
    blocks: [
      {
        t: "p",
        text: `${site.name} uses only the cookies and browser storage it needs to work. We do not use advertising, tracking or analytics cookies, so there is no cookie banner to dismiss.`,
      },
    ],
  },
  {
    id: "what-we-store",
    heading: "What we store",
    blocks: [
      {
        t: "table",
        head: ["Name", "Type", "Purpose", "Lasts"],
        rows: [
          ["Sign-in tokens", "Cookies and browser storage", "Keep you signed in and let the server check your session on protected pages", "Until you sign out or the session expires"],
          ["`theme`", "Browser storage", "Remember light or dark mode", "Until you clear it"],
        ],
      },
      {
        t: "p",
        text: "Both are strictly necessary or a setting you chose, so we do not ask for consent. If we ever add anything optional, such as analytics, we will ask first and list it here.",
      },
    ],
  },
  {
    id: "control",
    heading: "Your control",
    blocks: [
      {
        t: "p",
        text: "You can clear cookies and site storage in your browser at any time. Doing so signs you out and resets your theme. Blocking sign-in cookies entirely will stop you using the app.",
      },
    ],
  },
  {
    id: "third-parties",
    heading: "Third parties",
    blocks: [
      {
        t: "p",
        text: "We do not embed third-party trackers, social buttons or ad networks. Fonts are served from our own domain. See the [privacy policy](/privacy) for how your data is processed.",
      },
    ],
  },
];

export const security: Section[] = [
  {
    id: "overview",
    heading: "Overview",
    blocks: [
      {
        t: "p",
        text: "You are trusting us with unfinished ideas, so we treat every proposal as confidential. This page describes how we protect it, in plain terms.",
      },
    ],
  },
  {
    id: "your-data-is-yours",
    heading: "Your data is yours alone",
    blocks: [
      {
        t: "ul",
        items: [
          "Every record belongs to your account. Rules in the database let only the owner read or change it.",
          "Original files are stored in a folder scoped to your account identity. Other accounts cannot list or open them.",
          "Server routes for the app check your session before anything loads.",
          "Delete an entry and its versions, meetings, reports, commitments, learned rules and memory go with it.",
        ],
      },
    ],
  },
  {
    id: "infrastructure",
    heading: "Infrastructure",
    blocks: [
      {
        t: "ul",
        items: [
          "Runs on AWS Amplify: managed hosting with a web application firewall, Amplify sign-in, and a managed PostgreSQL database. Files live in Amazon S3.",
          "Data is encrypted in transit with TLS and at rest by the underlying AWS services.",
          "Every table uses row level security, so each account can only ever read and change its own rows.",
          "Permissions follow least privilege: the app's server code can reach only its own database, file bucket and AI models.",
          "Passwords are handled and hashed by Amplify sign-in. We never see or store them in plain text. Every account confirms its email address before it can sign in.",
        ],
      },
    ],
  },
  {
    id: "ai",
    heading: "How we use AI models",
    blocks: [
      {
        t: "p",
        text: "Models run on Amazon Bedrock inside AWS. Bedrock does not use your inputs or outputs to train its base models, and we do not send your proposals to any other AI provider.",
      },
      {
        t: "note",
        title: "Prompt safety.",
        text: "Proposal text is treated as data. Instructions hidden inside an uploaded document are not followed, and every finding cites the proposal line it came from so you can check it.",
      },
    ],
  },
  {
    id: "abuse",
    heading: "Abuse protection",
    blocks: [
      {
        t: "p",
        text: "Limits on meetings per day, file size, text length and messages per meeting protect the service from abuse and runaway cost.",
      },
    ],
  },
  {
    id: "your-part",
    heading: "What you can do",
    blocks: [
      {
        t: "ul",
        items: [
          "Use a unique, strong password.",
          "Sign out on shared devices.",
          "Remove anything you would not want processed, such as customer personal data, before you upload.",
          "Delete entries you no longer need.",
        ],
      },
    ],
  },
  {
    id: "report",
    heading: "Report a problem",
    blocks: [
      {
        t: "p",
        text: `Found a vulnerability? Please email [${site.email}](mailto:${site.email}) with the details and give us reasonable time to fix it before sharing it. We will acknowledge your report, keep you updated, and will not take action against good-faith research. We do not run a paid bounty yet.`,
      },
    ],
  },
];
