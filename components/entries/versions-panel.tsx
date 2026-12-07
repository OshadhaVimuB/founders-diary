"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { btn } from "@/components/landing/ui";
import { Panel } from "@/components/app/page";
import { voteStyle } from "@/components/meeting/parts";
import { loadVersionReports } from "@/lib/diary/api";

type Row = Awaited<ReturnType<typeof loadVersionReports>>[number];

// Version history with scores, plus revise and compare actions
export function VersionsPanel({
  entryId,
  canRevise,
}: Readonly<{ entryId: string; canRevise: boolean }>) {
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    let live = true;
    loadVersionReports(entryId)
      .then((r) => live && setRows(r))
      .catch(() => live && setRows([]));
    return () => {
      live = false;
    };
  }, [entryId]);

  return (
    <Panel title="Versions">
      {rows && (
        <ol className="grid gap-2">
          {[...rows].reverse().map((r) => {
            const verdict = r.report?.verdict
              ? voteStyle[r.report.verdict]
              : undefined;
            return (
              <li
                key={r.version.id}
                className="flex items-center gap-2.5 text-[14px]"
              >
                <span className="font-mono text-[12px] text-ink-faint">
                  v{r.version.versionNumber}
                </span>
                {r.report?.meetingId ? (
                  <Link
                    href={`/report/${r.report.meetingId}`}
                    className="tabular text-ink underline underline-offset-2"
                  >
                    {r.report.overallScore ?? "-"}
                  </Link>
                ) : (
                  <span className="text-ink-soft">No report</span>
                )}
                {verdict && (
                  <span
                    className={cn(
                      "rounded px-1.5 text-[12px]",
                      verdict.className,
                    )}
                  >
                    {verdict.label}
                  </span>
                )}
                {r.version.versionNumber > 1 && (
                  <Link
                    href={`/entries/${entryId}/compare?a=${r.version.versionNumber - 1}&b=${r.version.versionNumber}`}
                    className="ml-auto text-[13px] text-ink-soft underline underline-offset-2 hover:text-ink"
                  >
                    Compare
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      )}
      {canRevise && (
        <Link
          href={`/entries/${entryId}/revise`}
          className={cn(btn.soft, rows?.length ? "mt-4" : "")}
        >
          Revise this proposal
        </Link>
      )}
    </Panel>
  );
}
