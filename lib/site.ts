// Site-wide copy, links and CTA labels for the marketing site

// Env override first, then the production domain; localhost only in dev
function siteUrl() {
  const env = process.env.NEXT_PUBLIC_SITE_URL;
  if (env) return env.replace(/\/$/, "");
  return process.env.NODE_ENV === "production"
    ? "https://foundersdiary.tech"
    : "http://localhost:3000";
}
export const site = {
  name: "Founders Diary",
  url: siteUrl(),
  title: "Founders Diary: Your AI Board of Directors",
  description:
    "Upload a proposal and get reviewed, debated and scored by an AI board that remembers your journey.",
  tagline: "Your AI board of directors, and the diary that keeps you honest.",
  builtWith: "Built on AWS Amplify and Amazon Bedrock",
  email: "labs@worfilo.com",
  // Shown on the legal pages
  legalUpdated: "7 December 2026",
  disclaimer:
    "The board gives structured guidance, not legal or financial advice.",
} as const;

export const navLinks = [
  { label: "How it works", href: "#how-it-works" },
  { label: "The Board", href: "#the-board" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
] as const;

export const cta = {
  login: { label: "Log in", href: "/login" },
  getStarted: { label: "Get started free", href: "/signup" },
  heroPrimary: { label: "Hold your first board meeting", href: "/signup" },
  heroSecondary: { label: "Watch a meeting (60 sec)", href: "#meeting" },
  claimCard: { label: "Claim your card", href: "/signup" },
  final: { label: "Start free", href: "/signup" },
} as const;

export const footerLinks = [
  { label: "About", href: "#how-it-works" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "GitHub", href: "https://github.com" },
  { label: "Contact", href: "mailto:labs@worfilo.com" },
] as const;
