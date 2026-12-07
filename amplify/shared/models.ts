// Bedrock model ids in one place (plan.md 5.2)
export const MODELS = {
  // Cheap, fast: seat reviews, debate turns, gap checks, votes, profile work
  small: "nvidia.nemotron-super-3-120b",
  // Top model: chair summary and final report synthesis
  strong: "nvidia.nemotron-super-3-120b",
} as const;

export type ModelTier = keyof typeof MODELS;
