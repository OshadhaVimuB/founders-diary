import type { SeatId } from "@/lib/seats";

export type Author = SeatId | "founder" | "chair";

export type Quote = { author: Author; text: string };

export type ScoreChange = { label: string; from?: number; to: number };

export type ThreadItem =
  | {
      kind: "message";
      id: string;
      author: Author;
      time: string;
      text: string;
      // Shows a visible sample tag beside invented figures
      sample?: boolean;
      quote?: Quote;
      score?: ScoreChange;
      attachment?: { name: string; meta: string };
      reactions?: { label: string; count?: number; active?: boolean }[];
    }
  | { kind: "divider"; id: string; label: string }
  | {
      kind: "vote";
      id: string;
      time: string;
      go: number;
      revise: number;
      kill: number;
      ruling: string;
    };
