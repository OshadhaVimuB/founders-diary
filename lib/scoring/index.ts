// Board scoring (plan.md 6.5); pure so the orchestrator Lambda can import it

export const DIMENSIONS = [
  "market",
  "feasibility",
  "financials",
  "risk",
  "execution",
  "originality",
] as const;

export type Dimension = (typeof DIMENSIONS)[number];
export type Scores = Record<Dimension, number>;

export const dimensionLabel: Record<Dimension, string> = {
  market: "Market",
  feasibility: "Feasibility",
  financials: "Financials",
  risk: "Risk",
  execution: "Execution",
  originality: "Originality",
};

// Category weights for the overall score; each row sums to 1
export const categoryWeights: Record<string, Scores> = {
  saas: {
    market: 0.25,
    feasibility: 0.2,
    financials: 0.2,
    risk: 0.15,
    execution: 0.1,
    originality: 0.1,
  },
  marketplace: {
    market: 0.3,
    feasibility: 0.15,
    financials: 0.2,
    risk: 0.15,
    execution: 0.1,
    originality: 0.1,
  },
  socialImpact: {
    market: 0.2,
    feasibility: 0.2,
    financials: 0.15,
    risk: 0.15,
    execution: 0.2,
    originality: 0.1,
  },
  hardware: {
    market: 0.2,
    feasibility: 0.25,
    financials: 0.2,
    risk: 0.15,
    execution: 0.15,
    originality: 0.05,
  },
  internal: {
    market: 0.1,
    feasibility: 0.3,
    financials: 0.2,
    risk: 0.15,
    execution: 0.2,
    originality: 0.05,
  },
  other: {
    market: 0.2,
    feasibility: 0.2,
    financials: 0.2,
    risk: 0.15,
    execution: 0.15,
    originality: 0.1,
  },
};

// How much each seat's view counts per dimension; unlisted seats count 1
const seatWeights: Record<string, Partial<Scores>> = {
  ceo: { execution: 1.5, originality: 1.2 },
  cto: { feasibility: 2, risk: 1.2 },
  cfo: { financials: 2, risk: 1.2 },
  cmo: { market: 2, originality: 1.2 },
  legal: { risk: 2 },
  customer: { market: 1.5 },
  investor: { market: 1.2, financials: 1.2, originality: 1.5 },
  impact: { execution: 1.5 },
  supplyChain: { feasibility: 1.5, execution: 1.5 },
  manager: { execution: 1.5 },
  endUser: { market: 1.5 },
};

export const clampScore = (n: unknown) => {
  const v = Math.round(Number(n));
  return Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : 50;
};

export function toScores(v: unknown): Scores {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  return Object.fromEntries(
    DIMENSIONS.map((d) => [d, clampScore(o[d])]),
  ) as Scores;
}

export const seatAverage = (s: Scores) =>
  Math.round(DIMENSIONS.reduce((n, d) => n + s[d], 0) / DIMENSIONS.length);

// Dimension scores averaged across seats with seat weights
export function boardScores(bySeat: Record<string, Scores>): Scores {
  const seats = Object.keys(bySeat);
  return Object.fromEntries(
    DIMENSIONS.map((d) => {
      let sum = 0;
      let weight = 0;
      for (const id of seats) {
        const w = seatWeights[id]?.[d] ?? 1;
        sum += bySeat[id][d] * w;
        weight += w;
      }
      return [d, weight ? Math.round(sum / weight) : 0];
    }),
  ) as Scores;
}

export function overallScore(dims: Scores, category?: string | null) {
  const w = categoryWeights[category ?? "other"] ?? categoryWeights.other;
  return Math.round(DIMENSIONS.reduce((n, d) => n + dims[d] * w[d], 0));
}

export type Disagreement = {
  id: string;
  dimension: Dimension;
  high: string;
  low: string;
  highScore: number;
  lowScore: number;
  gap: number;
};

// Dimensions where two seats differ most, strongest first
export function findDisagreements(
  bySeat: Record<string, Scores>,
  { threshold = 18, limit = 3 } = {},
): Disagreement[] {
  const seats = Object.keys(bySeat);
  const out: Disagreement[] = [];
  for (const d of DIMENSIONS) {
    let high = seats[0];
    let low = seats[0];
    for (const id of seats) {
      if (bySeat[id][d] > bySeat[high][d]) high = id;
      if (bySeat[id][d] < bySeat[low][d]) low = id;
    }
    const gap = (bySeat[high]?.[d] ?? 0) - (bySeat[low]?.[d] ?? 0);
    if (high !== low && gap >= threshold)
      out.push({
        id: d,
        dimension: d,
        high,
        low,
        highScore: bySeat[high][d],
        lowScore: bySeat[low][d],
        gap,
      });
  }
  out.sort((a, b) => b.gap - a.gap);
  // Spread the debate across seats rather than one pair on every topic
  const picked: Disagreement[] = [];
  const pairs = new Set<string>();
  for (const d of out) {
    const pair = [d.high, d.low].sort().join("|");
    if (pairs.has(pair) && out.length > limit) continue;
    pairs.add(pair);
    picked.push(d);
    if (picked.length === limit) break;
  }
  return picked;
}

// Keeps the chair verdict consistent with the score and the vote split
export function settleVerdict(
  verdict: "go" | "revise" | "kill",
  overall: number,
  votes: { decision: string }[],
) {
  const kills = votes.filter((v) => v.decision === "kill").length;
  if (verdict === "revise" && overall >= 64 && kills <= 1) return "go";
  if (verdict === "go" && (overall < 58 || kills >= 2)) return "revise";
  if (verdict === "kill" && overall >= 42) return "revise";
  return verdict;
}
