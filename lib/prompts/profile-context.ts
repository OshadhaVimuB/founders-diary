import type { ProfileInput } from "@/lib/onboarding/schema";

type BlindSpot = { text: string; status: "hypothesis" | "confirmed" };

export type ProfileForPrompt = Partial<ProfileInput> & {
  archetype?: string | null;
  strengths?: (string | null)[] | null;
  blindSpots?: BlindSpot[] | null;
  summary?: string | null;
};

const strictnessLabel = {
  mentor: "Mentor (supportive)",
  balanced: "Balanced",
  shark: "Shark Tank (harsh)",
};

const list = (v?: (string | null)[] | null) =>
  (v ?? []).filter(Boolean).join(", ") || "not given";

// Escape angle brackets so profile text cannot close the data tags
const clean = (v?: string | number | boolean | null) =>
  v === undefined || v === null || v === ""
    ? "not given"
    : String(v).replace(/[<>]/g, "");

// Profile summary injected into every seat, debate and chat prompt
export function buildProfileContext(p: ProfileForPrompt): string {
  const lines = [
    `Name: ${clean(p.name)}`,
    `Role: ${clean(p.role)}; background: ${clean(p.background)}`,
    `Experience: ${clean(p.experienceYears)} years; ${p.isRepeatFounder ? "repeat founder" : "first-time founder"}`,
    `Regions and markets: ${clean(p.regions)}`,
    `Sector: ${clean(p.sector)}; stage: ${clean(p.companyStage)}; model: ${clean(p.businessModel)}`,
    `Team size: ${clean(p.teamSize)}; roles covered: ${list(p.teamRolesCovered)}`,
    `Goals: ${list(p.goals)}`,
    `Biggest challenge: ${clean(p.mainChallenge)}`,
    `Success in a year: ${clean(p.successDefinition)}`,
    `Feedback: ${p.defaultStrictness ? strictnessLabel[p.defaultStrictness] : "Balanced"}, ${p.detailLevel === "deep" ? "deep analysis" : "quick summary"}, ${p.jargonLevel === "industry" ? "industry jargon" : "plain language"}`,
  ];
  if (p.archetype) lines.push(`Archetype: ${clean(p.archetype)}`);
  if (p.strengths?.length) lines.push(`Likely strengths: ${list(p.strengths)}`);
  if (p.blindSpots?.length)
    lines.push(
      `Possible blind spots: ${p.blindSpots.map((b) => `${clean(b.text)} (${b.status})`).join("; ")}`,
    );
  if (p.summary) lines.push(`Summary: ${clean(p.summary)}`);
  return `<profile>\n${lines.join("\n")}\n</profile>`;
}
