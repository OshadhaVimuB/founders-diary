"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronDown, FileText, Loader2, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { btn } from "@/components/landing/ui";
import { SeatPortrait } from "@/components/seats/portrait";
import { AppPage, PageLoading, Panel } from "@/components/app/page";
import { MeetingPanel } from "./meeting-panel";
import { VersionsPanel } from "./versions-panel";
import { CommitmentsPanel } from "./commitments-panel";
import { isSeatId } from "@/lib/board/seating";
import { seatById } from "@/lib/seats";
import { categoryLabel, entryStatus, seatName } from "@/lib/entries/categories";
import {
  deleteEntry,
  loadEntry,
  parseContext,
  parseGaps,
  parseJson,
  runIntake,
  saveGaps,
  type BoardConfig,
  type Entry,
  type Gap,
  type Version,
} from "@/lib/entries/api";

type Loaded = {
  entry: Entry;
  version: Version | null;
  config: BoardConfig | null;
};
type Section = {
  id: string;
  heading: string;
  lines: { id: string; text: string }[];
};

const severity = {
  high: { label: "Needed", className: "bg-tint-blush text-vote-kill" },
  medium: { label: "Helpful", className: "bg-tint-butter text-vote-revise" },
  low: { label: "Nice to have", className: "bg-paper text-ink-soft" },
};

const contextLabels: Record<string, string> = {
  stage: "Stage",
  budget: "Budget",
  teamSize: "Team size",
  targetMarket: "Target market",
  timeline: "Timeline",
  reviewGoal: "Review goal",
};

function SeatChip({ id }: Readonly<{ id: string }>) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] text-ink-soft">
      <SeatPortrait id={id} size="xs" />
      {seatName(id)}
    </span>
  );
}

function GapCheck({
  data,
  onSaved,
}: Readonly<{
  data: Loaded & { version: Version };
  onSaved: (gaps: Gap[]) => void;
}>) {
  const [gaps, setGaps] = useState<Gap[]>(parseGaps(data.version.gaps));
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [problem, setProblem] = useState<string | null>(null);
  const answered = gaps.filter((g) => g.answer?.trim()).length;

  const save = async (finish: boolean) => {
    setStatus("saving");
    setProblem(null);
    try {
      await saveGaps(data.entry, data.version, gaps, finish);
      setStatus("saved");
      if (finish) onSaved(gaps);
    } catch {
      setStatus("idle");
      setProblem("Saving failed. Check your connection and try again.");
    }
  };

  if (!gaps.length)
    return (
      <Panel title="Gap check">
        <p className="text-[15px] text-ink">
          Nothing important is missing. The board has what it needs.
        </p>
        <button
          type="button"
          onClick={() => save(true)}
          disabled={status === "saving"}
          className={cn(btn.dark, "mt-5 disabled:opacity-50")}
        >
          Mark ready for the board
        </button>
      </Panel>
    );

  return (
    <Panel
      title="Gap check"
      action={
        <span className="tabular text-[13px] text-ink-soft">
          {answered} of {gaps.length} answered
        </span>
      }
    >
      <p className="-mt-1 mb-5 text-[14px] text-ink-soft">
        The board will ask about these. Answer what you can now, in a sentence
        or two. Skip anything you don&apos;t know yet.
      </p>
      <ol className="grid gap-4">
        {gaps.map((g, i) => (
          <li key={g.id} className="rounded-2xl border border-border p-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <span className="text-[15px] font-medium text-ink">
                {g.title}
              </span>
              <span
                className={cn(
                  "rounded-md px-1.5 py-0.5 text-[12px]",
                  severity[g.severity]?.className,
                )}
              >
                {severity[g.severity]?.label ?? "Helpful"}
              </span>
              <span className="ml-auto">
                <SeatChip id={g.seatId} />
              </span>
            </div>
            {g.why && (
              <p className="mt-1.5 text-[14px] text-ink-soft">{g.why}</p>
            )}
            <label
              htmlFor={`gap-${g.id}`}
              className="mt-3 block text-[14px] text-ink"
            >
              {g.question}
            </label>
            <textarea
              id={`gap-${g.id}`}
              rows={2}
              maxLength={800}
              value={g.answer ?? ""}
              onChange={(e) => {
                const v = e.target.value;
                setGaps((all) =>
                  all.map((x, j) => (j === i ? { ...x, answer: v } : x)),
                );
                setStatus("idle");
              }}
              placeholder="Your answer"
              className="mt-2 w-full resize-y rounded-[10px] border border-input bg-card px-3.5 py-2.5 text-[15px] leading-snug text-ink outline-none placeholder:text-ink-faint focus:border-ink"
            />
          </li>
        ))}
      </ol>
      {problem && (
        <p role="alert" className="mt-4 text-[14px] text-destructive">
          {problem}
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
        {status === "saved" && (
          <p
            aria-live="polite"
            className="mr-auto flex items-center gap-1.5 text-[14px] text-vote-go"
          >
            <Check className="size-4" aria-hidden /> Saved
          </p>
        )}
        <button
          type="button"
          onClick={() => save(false)}
          disabled={status === "saving"}
          className={cn(btn.soft, "disabled:opacity-50")}
        >
          Save answers
        </button>
        <button
          type="button"
          onClick={() => save(true)}
          disabled={status === "saving"}
          className={cn(btn.dark, "disabled:opacity-50")}
        >
          {status === "saving" && (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          )}
          {answered ? "Save and finish" : "Continue without answers"}
        </button>
      </div>
    </Panel>
  );
}

function ProposalPanel({ version }: Readonly<{ version: Version }>) {
  const [open, setOpen] = useState(false);
  const parsed = parseJson<unknown>(version.sections, []);
  const sections: Section[] = Array.isArray(parsed) ? parsed : [];
  return (
    <Panel title="Proposal">
      <div className="flex items-start gap-3">
        <FileText
          className="mt-0.5 size-5 shrink-0 text-ink-soft"
          aria-hidden
        />
        <div className="min-w-0 text-[14px]">
          <p className="truncate text-ink">
            {version.fileName ?? "Written in Founders Diary"}
          </p>
          <p className="tabular text-ink-soft">
            Version {version.versionNumber}
            {version.wordCount
              ? ` · ${version.wordCount.toLocaleString()} words`
              : ""}
            {sections.length
              ? ` · ${sections.length} ${sections.length === 1 ? "section" : "sections"}`
              : ""}
          </p>
        </div>
      </div>
      {version.summary && (
        <p className="mt-4 rounded-xl bg-paper p-3 text-[14px] leading-relaxed text-ink">
          <span className="block text-[12px] text-ink-soft">
            Summary the board reads first
          </span>
          {version.summary}
        </p>
      )}
      {sections.length > 0 && (
        <div className="mt-4 border-t border-border pt-3">
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="inline-flex items-center gap-1.5 rounded-md text-[14px] text-ink-soft hover:text-ink"
          >
            <ChevronDown
              className={cn(
                "size-4 transition-transform",
                open && "rotate-180",
              )}
              aria-hidden
            />
            {open ? "Hide outline" : "Show outline"}
          </button>
          {open && (
            <ol className="mt-3 grid gap-1.5 text-[14px]">
              {sections.map((s) => (
                <li key={s.id} className="flex justify-between gap-3">
                  <span className="truncate text-ink">{s.heading}</span>
                  <span className="tabular shrink-0 text-ink-faint">
                    {s.lines.length} lines
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </Panel>
  );
}

function DeletePanel({ id }: Readonly<{ id: string }>) {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <Panel title="Delete entry" className="border-vote-kill/25">
      <p className="text-[14px] text-ink-soft">
        Removes this entry, every version, the uploaded file and everything the
        board derived from it.
      </p>
      {confirm ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <p className="mr-2 text-[14px] text-ink">This cannot be undone.</p>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await deleteEntry(id);
                router.replace("/entries");
              } catch {
                setBusy(false);
                setFailed(true);
              }
            }}
            className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-tint-blush px-4 text-[15px] font-medium text-vote-kill hover:bg-vote-kill/20 disabled:opacity-50"
          >
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
            Delete entry
          </button>
          <button
            type="button"
            onClick={() => setConfirm(false)}
            className={btn.soft}
          >
            Keep it
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirm(true)}
          className={cn(btn.soft, "mt-4 text-vote-kill")}
        >
          Delete entry
        </button>
      )}
      {failed && (
        <p role="alert" className="mt-3 text-[14px] text-destructive">
          Deleting failed. Try again.
        </p>
      )}
    </Panel>
  );
}

export function EntryView({
  params,
}: Readonly<{ params: Promise<{ entryId: string }> }>) {
  const { entryId } = use(params);
  const search = useSearchParams();
  const [data, setData] = useState<Loaded | null | undefined>(undefined);
  const [error, setError] = useState(false);
  const [rerun, setRerun] = useState<"idle" | "running" | "failed">(
    search.get("intake") === "failed" ? "failed" : "idle",
  );

  const load = useCallback(async () => {
    try {
      setData(await loadEntry(entryId));
    } catch {
      setError(true);
    }
  }, [entryId]);

  useEffect(() => {
    let live = true;
    loadEntry(entryId)
      .then((d) => live && setData(d))
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, [entryId]);

  if (data === undefined) return <PageLoading error={error} />;
  if (data === null)
    return (
      <AppPage title="Entry not found">
        <p className="text-[15px] text-ink-soft">
          It may have been deleted.{" "}
          <Link
            href="/entries"
            className="underline underline-offset-2 hover:text-ink"
          >
            Back to entries
          </Link>
        </p>
      </AppPage>
    );

  const { entry, version, config } = data;
  const status = entryStatus[entry.status ?? "draft"] ?? entryStatus.draft;
  const context = parseContext(entry.contextForm);
  const contextRows = Object.entries(context).filter(
    ([, v]) => v && String(v).trim(),
  );
  const intakeMissing = !!version && !version.sections;

  const retry = async () => {
    if (!version) return;
    setRerun("running");
    try {
      await runIntake(entry, version);
      setRerun("idle");
      await load();
    } catch {
      setRerun("failed");
    }
  };

  return (
    <AppPage
      title={entry.title}
      intro={
        <span className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "rounded-md px-1.5 py-0.5 text-[12px]",
              status.className,
            )}
          >
            {status.label}
          </span>
          <span>{categoryLabel(entry.category)}</span>
        </span>
      }
    >
      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="grid content-start gap-5">
          {version && intakeMissing ? (
            <Panel title="Gap check">
              <p className="text-[15px] text-ink">
                {rerun === "running"
                  ? "The board is checking your proposal for gaps."
                  : "The gap check didn't finish. Your proposal is saved."}
              </p>
              <button
                type="button"
                onClick={retry}
                disabled={rerun === "running"}
                className={cn(btn.dark, "mt-5 disabled:opacity-50")}
              >
                {rerun === "running" ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : (
                  <RotateCcw className="size-4" aria-hidden />
                )}
                Run the gap check
              </button>
            </Panel>
          ) : version && entry.status === "gapCheck" ? (
            <GapCheck
              data={{ ...data, version }}
              onSaved={(gaps) =>
                setData({
                  ...data,
                  entry: { ...entry, status: "ready" },
                  version: { ...version, gaps: JSON.stringify(gaps) },
                })
              }
            />
          ) : version ? (
            <>
              <MeetingPanel entry={entry} version={version} />
              {parseGaps(version.gaps).some((g) => g.answer?.trim()) && (
                <Panel title="Your answers before the meeting">
                  <ul className="grid gap-3">
                    {parseGaps(version.gaps)
                      .filter((g) => g.answer?.trim())
                      .map((g) => (
                        <li
                          key={g.id}
                          className="rounded-xl bg-paper p-3 text-[14px]"
                        >
                          <p className="text-ink-soft">{g.question}</p>
                          <p className="mt-1 text-ink">{g.answer}</p>
                        </li>
                      ))}
                  </ul>
                </Panel>
              )}
            </>
          ) : null}
          {version && <ProposalPanel version={version} />}
        </div>

        <div className="grid content-start gap-5">
          <Panel title="Board">
            <ul className="grid gap-2">
              {(config?.seats ?? [])
                .filter((s): s is string => !!s)
                .map((id) => (
                  <li key={id} className="flex items-center gap-2.5">
                    <SeatChip id={id} />
                    {isSeatId(id) && (
                      <span className="truncate text-[12px] text-ink-faint">
                        {seatById[id].focus.slice(0, 2).join(", ")}
                      </span>
                    )}
                  </li>
                ))}
            </ul>
            <p className="mt-4 border-t border-border pt-3 text-[13px] text-ink-soft">
              Strictness:{" "}
              <span className="text-ink capitalize">
                {config?.strictness === "shark"
                  ? "Shark Tank"
                  : (config?.strictness ?? "balanced")}
              </span>
            </p>
          </Panel>
          {contextRows.length > 0 && (
            <Panel title="Context">
              <dl className="grid gap-2 text-[14px]">
                {contextRows.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4">
                    <dt className="text-ink-soft">{contextLabels[k] ?? k}</dt>
                    <dd className="text-right text-ink">{String(v)}</dd>
                  </div>
                ))}
              </dl>
            </Panel>
          )}
          <VersionsPanel
            key={version?.id}
            entryId={entry.id}
            canRevise={!!version && entry.status !== "meeting"}
          />
          <CommitmentsPanel entryId={entry.id} />
          <DeletePanel id={entry.id} />
        </div>
      </div>
    </AppPage>
  );
}
