import type { Diary } from "@/lib/diary/api";

export type Rarity = "common" | "rare" | "epic" | "legendary";
export type Theme = { from: string; to: string; accent: string; ink: string };

export const STATS = [
  ["vision", "Vision"],
  ["build", "Build"],
  ["money", "Money"],
  ["market", "Market"],
  ["hustle", "Hustle"],
  ["resilience", "Resilience"],
] as const;

// One palette per archetype; the seed shifts the pattern, not the palette
const themes: Record<string, Theme> = {
  "The Builder": { from: "#0f2a2e", to: "#1f5a52", accent: "#7ee0c3", ink: "#eafff8" },
  "The Visionary": { from: "#1d1840", to: "#3d2f8f", accent: "#b9a8ff", ink: "#f4f0ff" },
  "The Hustler": { from: "#3a1408", to: "#a8400f", accent: "#ffb27a", ink: "#fff3ea" },
  "The Strategist": { from: "#10202f", to: "#24506f", accent: "#8fd0ff", ink: "#eef8ff" },
  "The Operator": { from: "#1c1c1c", to: "#4a4a4a", accent: "#e8e8e8", ink: "#ffffff" },
  "The Changemaker": { from: "#102a14", to: "#2f7a2f", accent: "#c4f08a", ink: "#f4ffe8" },
  "The Creator": { from: "#3a0f2a", to: "#932a68", accent: "#ffadd6", ink: "#fff0f8" },
};

export const themeFor = (archetype?: string | null): Theme =>
  themes[archetype ?? ""] ?? themes["The Builder"];

// Small string hash and seeded generator so one seed always draws the same card
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function rng(seed: string) {
  let a = hash(seed) || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Shape =
  | { k: "circle"; x: number; y: number; r: number; o: number; ring: boolean }
  | { k: "line"; x1: number; y1: number; x2: number; y2: number; o: number };

// Shapes on a 100 by 140 canvas, drawn by both the SVG and the PNG export
export function shapesFor(seed: string): Shape[] {
  const r = rng(seed);
  const out: Shape[] = [];
  for (let i = 0; i < 9; i++)
    out.push({
      k: "circle",
      x: r() * 100,
      y: r() * 140,
      r: 6 + r() * 30,
      o: 0.06 + r() * 0.16,
      ring: r() > 0.5,
    });
  for (let i = 0; i < 7; i++) {
    const x = r() * 100;
    const y = r() * 140;
    const a = r() * Math.PI;
    const len = 20 + r() * 60;
    out.push({
      k: "line",
      x1: x,
      y1: y,
      x2: x + Math.cos(a) * len,
      y2: y + Math.sin(a) * len,
      o: 0.08 + r() * 0.14,
    });
  }
  return out;
}

// Looks like a sign-up number; derived from the seed until real order is stored
export const founderNumber = (seed: string, stored?: number | null) =>
  String(stored ?? 1 + (hash(seed) % 900)).padStart(4, "0");

const order: Rarity[] = ["common", "rare", "epic", "legendary"];

// Rarity is earned through activity in the diary, and never goes down
export function rarityFor(diary: Diary | null, stored?: string | null): Rarity {
  const reports = diary
    ? diary.entries.reduce(
        (n, e) => n + e.versions.filter((v) => v.report).length,
        0,
      )
    : 0;
  const kept = diary?.commitments.filter((c) => c.status === "kept").length ?? 0;
  const points = reports + kept * 2;
  const earned: Rarity =
    points >= 14 ? "legendary" : points >= 7 ? "epic" : points >= 3 ? "rare" : "common";
  const have = order.indexOf((stored as Rarity) ?? "common");
  return order[Math.max(have, order.indexOf(earned))];
}

export type Badge = { id: string; label: string };

export function badgesFor(diary: Diary | null): Badge[] {
  if (!diary) return [];
  const versions = diary.entries.flatMap((e) => e.versions);
  const reports = versions.filter((v) => v.report);
  const out: Badge[] = [];
  if (reports.length) out.push({ id: "first", label: "First board meeting" });
  if (reports.length >= 5) out.push({ id: "five", label: "Five meetings" });
  if (diary.entries.some((e) => e.versions.length >= 2))
    out.push({ id: "reviser", label: "Came back with a revision" });
  if (diary.entries.some((e) => {
    const s = e.versions.map((v) => v.report?.overallScore ?? 0);
    return s.length >= 2 && s[s.length - 1] > s[0];
  })) out.push({ id: "climber", label: "Raised a score" });
  if (diary.commitments.some((c) => c.status === "kept"))
    out.push({ id: "kept", label: "Kept a commitment" });
  if (reports.some((v) => v.report?.verdict === "go"))
    out.push({ id: "go", label: "Earned a Go" });
  return out;
}

// Seats that voted go most often, and seats that said kill or revise most
export function seatHighlights(diary: Diary | null) {
  const tally: Record<string, { go: number; hard: number }> = {};
  for (const v of diary?.votes ?? []) {
    const t = (tally[v.seatId] ??= { go: 0, hard: 0 });
    if (v.decision === "go") t.go += 1;
    else if (v.decision === "kill") t.hard += 2;
    else if (v.decision === "revise") t.hard += 1;
  }
  const ids = Object.keys(tally);
  if (!ids.length) return { favourite: null, toughest: null };
  const best = (f: (t: { go: number; hard: number }) => number) =>
    ids.reduce((a, b) => (f(tally[b]) > f(tally[a]) ? b : a));
  const fav = best((t) => t.go);
  const tough = best((t) => t.hard);
  return {
    favourite: tally[fav].go > 0 ? fav : null,
    toughest: tally[tough].hard > 0 ? tough : null,
  };
}
