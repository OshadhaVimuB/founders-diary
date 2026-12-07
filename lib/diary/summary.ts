import { parseJson } from "@/lib/entries/api";
import { toScores, type Scores } from "@/lib/scoring";
import type { Diary } from "./api";

export type NextUp = {
  id: string;
  title: string;
  reason: string;
  href: string;
  cta: string;
};

// The most recent report with the people and numbers behind it
export type Hero = {
  entryId: string;
  title: string;
  version: number;
  meetingId?: string | null;
  verdict?: string | null;
  score: number;
  delta: number | null;
  summary: string;
  votes: { seatId: string; decision: string }[];
  dims: Scores;
  prevDims: Scores | null;
};

export type Summary = {
  hero: Hero | null;
  live: { id: string; title: string } | null;
  entries: number;
  held: number;
  latest: {
    score: number;
    verdict?: string | null;
    delta: number | null;
    title: string;
  } | null;
  average: number | null;
  open: number;
  kept: number;
  nextUp: NextUp[];
};

// Numbers and next actions for the top of the dashboard
export function summarise(d: Diary): Summary {
  const scored = d.entries.flatMap((e) =>
    e.versions.flatMap((v, i) =>
      v.report?.overallScore != null
        ? [
            {
              at: v.report.createdAt,
              score: v.report.overallScore,
              verdict: v.report.verdict,
              title: e.entry.title,
              prev:
                e.versions
                  .slice(0, i)
                  .reverse()
                  .find((x) => x.report?.overallScore != null)?.report
                  ?.overallScore ?? null,
            },
          ]
        : [],
    ),
  );
  scored.sort((a, b) => a.at.localeCompare(b.at));
  const last = scored.at(-1);

  const latestPerEntry = d.entries.flatMap((e) => {
    const s = [...e.versions]
      .reverse()
      .find((v) => v.report?.overallScore != null)?.report?.overallScore;
    return s == null ? [] : [s];
  });

  const latestRow = d.entries
    .flatMap((e) =>
      e.versions.flatMap((v, i) =>
        v.report?.overallScore != null
          ? [{ e, v, i, at: v.report.createdAt }]
          : [],
      ),
    )
    .sort((a, b) => a.at.localeCompare(b.at))
    .at(-1);
  let hero: Hero | null = null;
  if (latestRow?.v.report) {
    const { e, v, i } = latestRow;
    const r = v.report!;
    const before = e.versions
      .slice(0, i)
      .reverse()
      .find((x) => x.report?.overallScore != null)?.report;
    const dims = (x?: { dimensionScores?: unknown } | null) =>
      x?.dimensionScores
        ? toScores(parseJson<unknown>(x.dimensionScores, {}))
        : null;
    hero = {
      entryId: e.entry.id,
      title: e.entry.title,
      version: v.version.versionNumber,
      meetingId: r.meetingId,
      verdict: r.verdict,
      score: r.overallScore ?? 0,
      delta:
        before?.overallScore == null
          ? null
          : (r.overallScore ?? 0) - before.overallScore,
      summary: r.chairSummary ?? "",
      votes: d.votes
        .filter((x) => x.meetingId && x.meetingId === r.meetingId)
        .map((x) => ({ seatId: x.seatId, decision: x.decision ?? "" })),
      dims: dims(r) ?? toScores({}),
      prevDims: dims(before),
    };
  }
  const liveMeeting = d.meetings.find(
    (m) => m.stage && m.stage !== "done" && m.stage !== "failed",
  );

  const nextUp: NextUp[] = [];
  const titleOf = new Map(d.entries.map((e) => [e.entry.id, e.entry.title]));
  for (const m of d.meetings)
    if (m.stage && m.stage !== "done" && m.stage !== "failed")
      nextUp.push({
        id: `m-${m.id}`,
        title: titleOf.get(m.entryId ?? "") ?? "Board meeting",
        reason: "The board is meeting now",
        href: `/meeting/${m.id}`,
        cta: "Rejoin",
      });
  for (const e of d.entries) {
    const base = { id: e.entry.id, title: e.entry.title };
    const href = `/entries/${e.entry.id}`;
    if (e.entry.status === "gapCheck")
      nextUp.push({
        ...base,
        reason: "Answer the board's gap questions",
        href,
        cta: "Continue",
      });
    else if (e.entry.status === "ready")
      nextUp.push({
        ...base,
        reason: "Ready for the board",
        href,
        cta: "Hold the meeting",
      });
    else if (e.entry.status === "reported") {
      const v = e.versions.at(-1)?.report?.verdict;
      if (v === "revise" || v === "kill")
        nextUp.push({
          ...base,
          reason:
            v === "kill"
              ? "The board advised against it. Rework and resubmit"
              : "The board asked for changes",
          href: `${href}/revise`,
          cta: "Revise",
        });
    }
  }

  return {
    hero,
    live: liveMeeting
      ? {
          id: liveMeeting.id,
          title: titleOf.get(liveMeeting.entryId ?? "") ?? "your proposal",
        }
      : null,
    entries: d.entries.length,
    held: d.meetings.filter((m) => m.stage === "done").length,
    latest: last
      ? {
          score: last.score,
          verdict: last.verdict,
          delta: last.prev == null ? null : last.score - last.prev,
          title: last.title,
        }
      : null,
    average: latestPerEntry.length
      ? Math.round(
          latestPerEntry.reduce((a, b) => a + b, 0) / latestPerEntry.length,
        )
      : null,
    open: d.commitments.filter((c) => c.status === "open").length,
    kept: d.commitments.filter((c) => c.status === "kept").length,
    nextUp: nextUp.slice(0, 4),
  };
}
