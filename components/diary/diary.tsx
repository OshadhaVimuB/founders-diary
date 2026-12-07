"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { btn } from "@/components/landing/ui";
import { categoryLabel, entryStatus } from "@/lib/entries/categories";
import { voteStyle } from "@/components/meeting/parts";
import type { Diary as DiaryData, DiaryEntry } from "@/lib/diary/api";
import type { TrendPoint } from "./trend";

const date = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
      })
    : "";

function Strip({ item }: Readonly<{ item: DiaryEntry }>) {
  return (
    <ol className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1">
      {item.versions.map((v, i) => {
        const score = v.report?.overallScore;
        const verdict = v.report?.verdict
          ? voteStyle[v.report.verdict]
          : undefined;
        const prev = item.versions[i - 1]?.report?.overallScore;
        const delta =
          score != null && prev != null && score !== prev ? score - prev : null;
        return (
          <li key={v.version.id} className="flex items-center gap-1.5">
            {i > 0 && (
              <ArrowRight className="size-3 text-ink-faint" aria-hidden />
            )}
            <Link
              href={
                v.report?.meetingId
                  ? `/report/${v.report.meetingId}`
                  : `/entries/${item.entry.id}`
              }
              className="inline-flex items-center gap-1.5 rounded-md bg-paper px-2 py-1 text-[12px] hover:bg-paper-deep"
            >
              <span className="font-mono text-ink-faint">
                v{v.version.versionNumber}
              </span>
              {score != null ? (
                <>
                  <span className="tabular text-ink">{score}</span>
                  {verdict && (
                    <span className={cn("rounded px-1", verdict.className)}>
                      {verdict.label}
                    </span>
                  )}
                  {delta != null && (
                    <span
                      className={cn(
                        "tabular",
                        delta > 0 ? "text-vote-go" : "text-vote-kill",
                      )}
                    >
                      {delta > 0 ? "+" : ""}
                      {delta}
                    </span>
                  )}
                </>
              ) : (
                <span className="text-ink-soft">No report</span>
              )}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

export function Timeline({ entries }: Readonly<{ entries: DiaryEntry[] }>) {
  return (
    <ul className="divide-y divide-border">
      {entries.map((item) => {
        const s =
          entryStatus[item.entry.status ?? "draft"] ?? entryStatus.draft;
        return (
          <li key={item.entry.id} className="py-3.5 first:pt-0 last:pb-0">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <Link
                  href={`/entries/${item.entry.id}`}
                  className="block truncate text-[15px] text-ink hover:underline"
                >
                  {item.entry.title}
                </Link>
                <p className="text-[13px] text-ink-soft">
                  {categoryLabel(item.entry.category)} ·{" "}
                  {date(item.entry.updatedAt)}
                </p>
              </div>
              <span
                className={cn(
                  "shrink-0 rounded-md px-1.5 py-0.5 text-[12px]",
                  s.className,
                )}
              >
                {s.label}
              </span>
            </div>
            {item.versions.length > 0 && <Strip item={item} />}
          </li>
        );
      })}
    </ul>
  );
}

export function trendPoints(data: DiaryData): TrendPoint[] {
  return data.entries
    .flatMap((e) =>
      e.versions.flatMap((v) =>
        v.report?.overallScore != null
          ? [
              {
                at: v.report.createdAt,
                score: v.report.overallScore,
                title: `${e.entry.title} v${v.version.versionNumber}`,
              },
            ]
          : [],
      ),
    )
    .sort((a, b) => a.at.localeCompare(b.at))
    .map((p) => ({ label: date(p.at), score: p.score, title: p.title }));
}

export function EmptyDiary() {
  return (
    <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
      <BookOpen className="size-5 shrink-0 text-ink-soft" aria-hidden />
      <p className="max-w-[460px] flex-1 text-[14px] leading-relaxed text-ink-soft">
        No entries yet. Bring a proposal, pitch or plan and the board checks it
        for gaps before the meeting.
      </p>
      <Link href="/entries/new" className={cn(btn.dark, "h-10 shrink-0")}>
        <Plus className="size-4" aria-hidden />
        New entry
      </Link>
    </div>
  );
}
