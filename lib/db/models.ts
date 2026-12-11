import type { Tables } from "./types";

type CamelCase<S extends string> = S extends `${infer H}_${infer T}`
  ? `${H}${Capitalize<CamelCase<T>>}`
  : S;
type SnakeCase<S extends string> = S extends `${infer H}${infer T}`
  ? `${H extends Uppercase<H> ? (H extends Lowercase<H> ? H : `_${Lowercase<H>}`) : H}${SnakeCase<T>}`
  : S;

export type Camel<T> = {
  [K in keyof T as K extends string ? CamelCase<K> : K]: T[K];
};
export type Snake<T> = {
  [K in keyof T as K extends string ? SnakeCase<K> : K]: T[K];
};

const camelKey = (k: string) => k.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase());
const snakeKey = (k: string) => k.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

// Postgres row (snake_case) to the app's camelCase shape
export function fromRow<T>(row: unknown): T {
  return Object.fromEntries(
    Object.entries(row as Record<string, unknown>).map(([k, v]) => [camelKey(k), v]),
  ) as T;
}

export const fromRows = <T>(rows: unknown[] | null | undefined): T[] =>
  (rows ?? []).map((r) => fromRow<T>(r));

// App object to a row for insert or update; undefined fields are left out.
// Typed loosely so it fits any table's insert or update shape
export function toRow(obj: Record<string, unknown>): never {
  return Object.fromEntries(
    Object.entries(obj)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => [snakeKey(k), v]),
  ) as never;
}

export type TableName =
  | "founder_profiles"
  | "founder_cards"
  | "entries"
  | "proposal_versions"
  | "board_configs"
  | "meetings"
  | "debate_messages"
  | "seat_reviews"
  | "votes"
  | "board_reports"
  | "findings"
  | "challenges"
  | "profile_changes"
  | "commitments"
  | "learned_rules"
  | "memory_chunks";

type Row<T extends TableName> = Camel<Tables<T>>;
type With<T, U> = Omit<T, keyof U> & U;

export type EntryStatus = "draft" | "gapCheck" | "ready" | "meeting" | "reported" | "archived";
export type Strictness = "mentor" | "balanced" | "shark";
export type MeetingMode = "observer" | "participant" | "chair";
export type MeetingState = "running" | "paused" | "voting" | "done";
export type MeetingStage =
  | "queued"
  | "reviewing"
  | "questioning"
  | "debating"
  | "voting"
  | "chairing"
  | "done"
  | "failed";
export type Decision = "go" | "revise" | "kill";

export type FounderProfile = With<
  Row<"founder_profiles">,
  {
    defaultStrictness: Strictness | null;
    detailLevel: "quick" | "deep" | null;
    jargonLevel: "plain" | "industry" | null;
  }
>;
export type FounderCard = With<
  Row<"founder_cards">,
  { rarity: "common" | "rare" | "epic" | "legendary" | null }
>;
export type Entry = With<Row<"entries">, { status: EntryStatus | null }>;
export type Version = With<
  Row<"proposal_versions">,
  { sourceType: "upload" | "text" | null }
>;
export type BoardConfig = With<Row<"board_configs">, { strictness: Strictness | null }>;
export type Meeting = With<
  Row<"meetings">,
  { mode: MeetingMode | null; state: MeetingState | null; stage: MeetingStage | null }
>;
export type Message = With<
  Row<"debate_messages">,
  { authorType: "seat" | "founder" | "moderator" | null }
>;
export type SeatReview = Row<"seat_reviews">;
export type Vote = With<Row<"votes">, { decision: Decision | null }>;
export type Report = With<Row<"board_reports">, { verdict: Decision | null }>;
export type Finding = With<
  Row<"findings">,
  {
    type: "strength" | "weakness" | "opportunity" | "threat" | null;
    confidence: "high" | "medium" | "low" | null;
  }
>;
export type Challenge = Row<"challenges">;
export type ProfileChange = Row<"profile_changes">;
export type Commitment = With<
  Row<"commitments">,
  { status: "open" | "kept" | "dropped" }
>;
export type LearnedRule = Row<"learned_rules">;
export type MemoryChunk = Row<"memory_chunks">;
