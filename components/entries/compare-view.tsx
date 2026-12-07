"use client";

import { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { AppPage, PageLoading, Panel } from "@/components/app/page";
import { voteStyle, SeatAvatar, speakerName } from "@/components/meeting/parts";
import { loadEntry, parseJson } from "@/lib/entries/api";
import { loadVersionReports } from "@/lib/diary/api";
import { diffText } from "@/lib/diary/diff";
import {
  DIMENSIONS,
  dimensionLabel,
  seatAverage,
  toScores,
  type Scores,
} from "@/lib/scoring";

type Row = Awaited<ReturnType<typeof loadVersionReports>>[number];

function Delta({ from, to }: Readonly<{ from?: number; to?: number }>) {
  if (from == null || to == null) return <span className="text-ink-faint">-</span>;
  const d = to - from;
  return (
    <span
      className={cn(
        "tabular",
        d > 0 && "text-vote-go",
        d < 0 && "text-vote-kill",
        d === 0 && "text-ink-faint",
      )}
    >
      {d > 0 ? "+" : ""}
      {d}
    </span>
  );
}

const seatMap = (row: Row) =>
  parseJson<Record<string, Partial<Scores>>>(row.report?.seatScores, {});
const dimMap = (row: Row) =>
  parseJson<Partial<Scores>>(row.report?.dimensionScores, {});

export function CompareView({
  params,
}: Readonly<{ params: Promise<{ entryId: string }> }>) {
  const { entryId } = use(params);
  const search = useSearchParams();
  const [title, setTitle] = useState("");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let live = true;
    Promise.all([loadEntry(entryId), loadVersionReports(entryId)])
      .then(([e, r]) => {
        if (!live) return;
        setTitle(e?.entry.title ?? "");
        setRows(r);
      })
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, [entryId]);

  const last = rows ? rows.length : 0;
  const bNum = Number(search.get("b")) || last;
  const aNum = Number(search.get("a")) || Math.max(1, bNum - 1);
  const a = rows?.find((r) => r.version.versionNumber === aNum);
  const b = rows?.find((r) => r.version.versionNumber === bNum);

  const diff = useMemo(
    () =>
      a && b
        ? diffText(a.version.extractedText ?? "", b.version.extractedText ?? "")
        : [],
    [a, b],
  );

  if (!rows) return <PageLoading error={error} />;
  if (!a || !b || a === b)
    return (
      <AppPage title="Compare versions">
        <p className="text-[15px] text-ink-soft">
          You need two versions to compare.{" "}
          <Link
            href={`/entries/${entryId}`}
            className="underline underline-offset-2 hover:text-ink"
          >
            Back to the entry
          </Link>
        </p>
      </AppPage>
    );

  const sa = seatMap(a);
  const sb = seatMap(b);
  const da = toScores(dimMap(a));
  const db = toScores(dimMap(b));
  const seats = Object.keys({ ...sa, ...sb });
  const changed = diff.filter((c) => c.kind !== "same").length;

  const pick = (key: "a" | "b", n: number) => {
    const next = new URLSearchParams(search.toString());
    next.set("a", String(key === "a" ? n : aNum));
    next.set("b", String(key === "b" ? n : bNum));
    return `?${next.toString()}`;
  };

  return (
    <AppPage
      wide
      title={`${title || "Entry"}: version ${a.version.versionNumber} to ${b.version.versionNumber}`}
      intro={`${changed} paragraph${changed === 1 ? "" : "s"} changed`}
      actions={
        <Link
          href={`/entries/${entryId}`}
          className="text-[14px] text-ink-soft underline underline-offset-2 hover:text-ink"
        >
          Back to the entry
        </Link>
      }
    >
      <div className="mb-5 flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-ink-soft">
        {(["a", "b"] as const).map((k) => (
          <p key={k} className="flex items-center gap-2">
            {k === "a" ? "From" : "To"}
            {rows.map((r) => {
              const n = r.version.versionNumber;
              const on = n === (k === "a" ? aNum : bNum);
              return (
                <Link
                  key={n}
                  href={pick(k, n)}
                  aria-current={on ? "true" : undefined}
                  className={cn(
                    "rounded-md px-2 py-0.5 font-mono text-[12px]",
                    on ? "bg-ink text-paper" : "bg-paper hover:bg-paper-deep",
                  )}
                >
                  v{n}
                </Link>
              );
            })}
          </p>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="What changed in the text">
          {diff.length ? (
            <div className="grid gap-1.5 text-[14px] leading-relaxed">
              {diff.map((c, i) => (
                <p
                  key={i}
                  className={cn(
                    "rounded-md px-2.5 py-1.5",
                    c.kind === "same" && "text-ink-soft",
                    c.kind === "add" && "bg-tint-mint text-ink",
                    c.kind === "del" &&
                      "bg-tint-blush text-ink line-through decoration-vote-kill/50",
                  )}
                >
                  <span className="sr-only">
                    {c.kind === "add"
                      ? "Added: "
                      : c.kind === "del"
                        ? "Removed: "
                        : ""}
                  </span>
                  {c.text}
                </p>
              ))}
            </div>
          ) : (
            <p className="text-[14px] text-ink-soft">No text to compare.</p>
          )}
        </Panel>

        <div className="grid content-start gap-5">
          <Panel title="Board verdict">
            <div className="grid grid-cols-2 gap-4">
              {[a, b].map((r) => (
                <div key={r.version.id}>
                  <p className="font-mono text-[12px] text-ink-faint">
                    v{r.version.versionNumber}
                  </p>
                  <p className="tabular text-[28px] leading-9 font-semibold text-ink">
                    {r.report?.overallScore ?? "-"}
                  </p>
                  {r.report?.verdict && (
                    <span
                      className={cn(
                        "rounded-md px-1.5 py-0.5 text-[12px]",
                        voteStyle[r.report.verdict]?.className,
                      )}
                    >
                      {voteStyle[r.report.verdict]?.label}
                    </span>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-3 text-[14px] text-ink-soft">
              Change{" "}
              <Delta
                from={a.report?.overallScore ?? undefined}
                to={b.report?.overallScore ?? undefined}
              />
            </p>
          </Panel>

          {a.report && b.report && (
            <Panel title="By dimension">
              <ul className="grid gap-2 text-[14px]">
                {DIMENSIONS.map((d) => (
                  <li key={d} className="flex items-center justify-between">
                    <span className="text-ink-soft">{dimensionLabel[d]}</span>
                    <span className="tabular flex gap-3 text-ink">
                      {da[d]} to {db[d]}
                      <Delta from={da[d]} to={db[d]} />
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          {seats.length > 0 && (
            <Panel title="By seat">
              <ul className="grid gap-2.5 text-[14px]">
                {seats.map((id) => {
                  const x = sa[id] ? seatAverage(toScores(sa[id])) : undefined;
                  const y = sb[id] ? seatAverage(toScores(sb[id])) : undefined;
                  return (
                    <li key={id} className="flex items-center gap-2.5">
                      <SeatAvatar id={id} size="sm" />
                      <span className="min-w-0 flex-1 truncate text-ink">
                        {speakerName(id)}
                      </span>
                      <span className="tabular text-ink-soft">
                        {x ?? "-"} to {y ?? "-"}
                      </span>
                      <Delta from={x} to={y} />
                    </li>
                  );
                })}
              </ul>
            </Panel>
          )}
        </div>
      </div>
    </AppPage>
  );
}
