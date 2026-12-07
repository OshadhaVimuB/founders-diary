"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FileDown, MessagesSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { AppPage, PageLoading, Panel } from "@/components/app/page";
import { btn } from "@/components/landing/ui";
import { SeatAvatar, speakerName } from "@/components/meeting/parts";
import { categoryLabel } from "@/lib/entries/categories";
import { boardScores, toScores, type Scores } from "@/lib/scoring";
import { parseRecommendations } from "@/lib/meetings/api";
import {
  loadReportData,
  parseDims,
  parseEvidence,
  parseIssues,
  parseQuestions,
  parseRisks,
  parseSections,
  type Finding,
  type ReportData,
} from "@/lib/meetings/report";
import { DimensionRadar, RiskHeatmap, SeatScoreGrid } from "./charts";
import { EvidenceChip, ProposalPanel, type Active } from "./evidence";
import { AcceptRecommendation, RateFinding } from "./actions";
import { loadCommitments, type Commitment } from "@/lib/diary/api";
import { AnswerQuestion, ChallengeFinding, SeatChat } from "./board-talk";
import { saveSeatChanges, seatScoresOf, type Change } from "@/lib/meetings/chat";

const date = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

const swotKinds = [
  { type: "strength", title: "Strengths" },
  { type: "weakness", title: "Weaknesses" },
  { type: "opportunity", title: "Opportunities" },
  { type: "threat", title: "Threats" },
] as const;

const severity = [
  { id: "critical", label: "Critical", className: "bg-tint-blush text-vote-kill" },
  { id: "major", label: "Major", className: "bg-paper-deep text-ink" },
  { id: "minor", label: "Minor", className: "bg-paper-deep text-ink-soft" },
] as const;

function Level({ label, value }: Readonly<{ label: string; value: string }>) {
  return (
    <span className="rounded-md bg-paper-deep px-1.5 py-0.5 text-[12px] text-ink-soft capitalize">
      {label} {value}
    </span>
  );
}

function Seated({
  seatId,
  children,
}: Readonly<{ seatId?: string | null; children: React.ReactNode }>) {
  return (
    <li className="flex gap-3">
      {seatId ? <SeatAvatar id={seatId} size="sm" /> : <span className="w-6" />}
      <div className="min-w-0 flex-1 text-[14px] leading-snug text-ink">
        {children}
        {seatId && (
          <span className="mt-0.5 block text-[12px] text-ink-faint">
            {speakerName(seatId)}
          </span>
        )}
      </div>
    </li>
  );
}

function Report({ data }: Readonly<{ data: ReportData }>) {
  const { meeting, report, entry, version, reviews, votes, findings, memory } =
    data;
  const [active, setActive] = useState<Active>(null);
  const [committed, setCommitted] = useState<Commitment[] | null>(null);
  useEffect(() => {
    if (!entry) return;
    let live = true;
    loadCommitments(entry.id)
      .then((c) => live && setCommitted(c))
      .catch(() => live && setCommitted([]));
    return () => {
      live = false;
    };
  }, [entry]);

  const [bySeat, setBySeat] = useState<Record<string, Scores>>(() =>
    seatScoresOf(data),
  );
  const [dims, setDims] = useState<Scores>(() =>
    toScores(parseDims(report.dimensionScores)),
  );
  const [overall, setOverall] = useState<number | null>(
    report.overallScore ?? null,
  );
  const [withdrawn, setWithdrawn] = useState<Set<string>>(
    () => new Set(findings.filter((f) => f.rating === "withdrawn").map((f) => f.id)),
  );

  // A founder answer can move a seat's scores; the board scores follow
  const applyChanges = async (seatId: string, changes: Change[]) => {
    if (!changes.length) return;
    const next = {
      ...bySeat,
      [seatId]: {
        ...bySeat[seatId],
        ...Object.fromEntries(changes.map((c) => [c.dimension, c.to])),
      },
    } as Record<string, Scores>;
    const saved = await saveSeatChanges(data, next);
    setBySeat(next);
    setDims(boardScores(next));
    setOverall(saved.overall);
  };
  const recs = parseRecommendations(report.recommendations);
  const sections = parseSections(version?.sections);

  const risks = reviews
    .flatMap((r) => parseRisks(r.risks).map((x) => ({ ...x, seatId: r.seatId })))
    .map((r, i) => ({ ...r, n: i + 1 }));
  const issues = reviews.flatMap((r) =>
    parseIssues(r.issues).map((x) => ({ ...x, seatId: r.seatId })),
  );
  const questions = reviews.flatMap((r) =>
    parseQuestions(r.questions).map((x) => ({ ...x, seatId: r.seatId })),
  );

  const cited = findings.filter((f) => parseEvidence(f.evidence)?.verified);
  const share = findings.length
    ? Math.round((cited.length / findings.length) * 100)
    : 0;

  const pick = (a: Active) => setActive(a);
  const orderedVotes = votes.filter((v) => v.decision);

  return (
    <AppPage
      wide
      title={entry?.title ?? "Board report"}
      intro={[
        entry && categoryLabel(entry.category),
        version && `Version ${version.versionNumber}`,
        date(report.createdAt),
      ]
        .filter(Boolean)
        .join(" · ")}
      actions={
        <div className="flex flex-wrap gap-2 print:hidden">
          <button type="button" onClick={() => window.print()} className={btn.light}>
            <FileDown className="size-4" aria-hidden />
            Export PDF
          </button>
          <Link href={`/meeting/${meeting.id}`} className={btn.light}>
            <MessagesSquare className="size-4" aria-hidden />
            Replay the meeting
          </Link>
          {entry && (
            <Link href={`/entries/${entry.id}`} className={btn.light}>
              <ArrowLeft className="size-4" aria-hidden />
              Entry
            </Link>
          )}
        </div>
      }
    >
      <section
        aria-label="The chair's verdict"
        className="rounded-[16px] bg-ink p-5 text-paper sm:p-7"
      >
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-[16px] font-medium">The chair&apos;s verdict</h2>
          <span className="rounded-md bg-paper/10 px-2 py-0.5 text-[13px] font-medium text-paper capitalize">
            {report.verdict}
          </span>
          <span className="tabular ml-auto text-[56px] leading-none font-semibold tracking-[-0.03em]">
            {overall ?? "–"}
            <span className="text-[14px] font-normal text-paper/60"> / 100</span>
          </span>
        </div>
        <p className="mt-4 max-w-[68ch] text-[16px] leading-relaxed text-paper/90">
          {report.chairSummary}
        </p>
        {orderedVotes.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2 border-t border-paper/15 pt-4">
            {orderedVotes.map((v) => (
              <li
                key={v.id}
                title={v.reason ?? undefined}
                className="flex items-center gap-2 rounded-[10px] bg-paper/10 py-1 pr-2.5 pl-1"
              >
                <SeatAvatar id={v.seatId} size="sm" />
                <span className="text-[13px]">{speakerName(v.seatId)}</span>
                <span className="text-[13px] font-medium text-paper capitalize">
                  {v.decision}
                </span>
              </li>
            ))}
          </ul>
        )}
        {(report.riskiestAssumption || report.experiment) && (
          <dl className="mt-5 grid gap-4 border-t border-paper/15 pt-4 text-[14px] sm:grid-cols-2">
            {report.riskiestAssumption && (
              <div>
                <dt className="text-paper/60">Riskiest assumption</dt>
                <dd className="mt-0.5">{report.riskiestAssumption}</dd>
              </div>
            )}
            {report.experiment && (
              <div>
                <dt className="text-paper/60">Test it next</dt>
                <dd className="mt-0.5">{report.experiment}</dd>
              </div>
            )}
          </dl>
        )}
      </section>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="grid grid-cols-1 gap-6">
          <Panel title="Scores">
            <DimensionRadar scores={dims} />
            <div className="mt-6 border-t border-border pt-5">
              <h3 className="mb-3 text-[14px] font-medium text-ink">By seat</h3>
              <SeatScoreGrid bySeat={bySeat} />
            </div>
          </Panel>

          {recs.length > 0 && (
            <Panel title="Recommendations">
              <ol className="grid gap-4">
                {recs.map((r, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="tabular w-4 shrink-0 text-[14px] text-ink-faint">
                      {i + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[15px] text-ink">{r.text}</p>
                      <p className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <Level label="Impact" value={r.impact} />
                        <Level label="Effort" value={r.effort} />
                        {r.seatId && (
                          <span className="text-[12px] text-ink-faint">
                            {speakerName(r.seatId)}
                          </span>
                        )}
                        {committed && (
                          <AcceptRecommendation
                            entry={entry}
                            recommendationId={`${report.id}:${i}`}
                            text={r.text}
                            accepted={committed.some(
                              (c) => c.recommendationId === `${report.id}:${i}`,
                            )}
                          />
                        )}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </Panel>
          )}

          <Panel
            title="What the board found"
            action={
              <span className="tabular text-[13px] text-ink-soft">
                {share}% cite your proposal
              </span>
            }
          >
            <div className="grid gap-6 sm:grid-cols-2">
              {swotKinds.map((k) => {
                const list = findings.filter((f: Finding) => f.type === k.type);
                return (
                  <div key={k.type}>
                    <h3 className="mb-3 text-[14px] font-medium text-ink">
                      {k.title}
                    </h3>
                    {list.length === 0 ? (
                      <p className="text-[13px] text-ink-soft">None raised.</p>
                    ) : (
                      <ul className="grid gap-4">
                        {list.map((f) => (
                          <Seated key={f.id} seatId={f.seatId}>
                            <p className={withdrawn.has(f.id) ? "text-ink-faint line-through" : undefined}>
                              {f.text}
                            </p>
                            {withdrawn.has(f.id) && (
                              <span className="text-[12px] text-ink-soft">Withdrawn by the seat after your challenge.</span>
                            )}
                            <span className="mt-1.5 block">
                              <EvidenceChip
                                evidence={parseEvidence(f.evidence)}
                                active={active}
                                onPick={pick}
                              />
                            </span>
                            <RateFinding finding={f} entry={entry} />
                            {!withdrawn.has(f.id) && (
                              <ChallengeFinding
                                data={data}
                                finding={f}
                                onWithdrawn={() => setWithdrawn((w) => new Set(w).add(f.id))}
                              />
                            )}
                          </Seated>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </Panel>

          {memory.length > 0 && (
            <Panel title="From earlier entries">
              <div className="grid gap-4">
                {memory.map((m, i) => (
                  <p
                    key={i}
                    className="text-[14px] leading-relaxed whitespace-pre-line text-ink"
                  >
                    {m}
                  </p>
                ))}
              </div>
            </Panel>
          )}

          <Panel title="Risk heatmap">
            <RiskHeatmap risks={risks} />
          </Panel>

          <Panel title="Issues by severity">
            {issues.length === 0 ? (
              <p className="text-[14px] text-ink-soft">No issues were raised.</p>
            ) : (
              <div className="grid gap-6">
                {severity.map((s) => {
                  const list = issues.filter((i) => i.severity === s.id);
                  if (!list.length) return null;
                  return (
                    <div key={s.id}>
                      <h3 className="mb-3 flex items-center gap-2 text-[14px] font-medium text-ink">
                        <span
                          className={cn(
                            "rounded-md px-1.5 py-0.5 text-[12px] font-medium",
                            s.className,
                          )}
                        >
                          {s.label}
                        </span>
                        <span className="tabular text-ink-faint">
                          {list.length}
                        </span>
                      </h3>
                      <ul className="grid gap-4">
                        {list.map((i, n) => (
                          <Seated key={n} seatId={i.seatId}>
                            <p>{i.text}</p>
                            <span className="mt-1.5 block">
                              <EvidenceChip
                                evidence={i.evidence}
                                active={active}
                                onPick={pick}
                              />
                            </span>
                          </Seated>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}
          </Panel>

          {questions.length > 0 && (
            <Panel title="Questions for you">
              <ul className="grid gap-4">
                {questions.map((q, i) => (
                  <Seated key={i} seatId={q.seatId}>
                    <p>{q.text}</p>
                    {q.why && (
                      <p className="mt-0.5 text-[13px] text-ink-soft">{q.why}</p>
                    )}
                    <AnswerQuestion
                      data={data}
                      seatId={q.seatId}
                      question={q.text}
                      onChanges={applyChanges}
                    />
                  </Seated>
                ))}
              </ul>
            </Panel>
          )}

          <div className="print:hidden">
            <Panel title="Talk to a seat">
              <SeatChat data={data} />
            </Panel>
          </div>

          <p className="text-[13px] leading-relaxed text-ink-faint">
            This report is guidance from AI seats, not legal or financial
            advice. Findings marked General knowledge are not tied to a line in
            your proposal, so check them before you rely on them.
          </p>
        </div>

        <aside className="lg:sticky lg:top-6">
          <Panel title="Your proposal">
            <ProposalPanel
              sections={sections}
              fallback={version?.extractedText ?? ""}
              active={active}
            />
          </Panel>
        </aside>
      </div>
    </AppPage>
  );
}

export function ReportView({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = use(params);
  const [data, setData] = useState<ReportData | null | undefined>(undefined);
  const [error, setError] = useState(false);

  useEffect(() => {
    let live = true;
    loadReportData(id)
      .then((d) => live && setData(d))
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, [id]);

  if (data === undefined) return <PageLoading error={error} />;
  if (data === null)
    return (
      <AppPage title="No report yet">
        <p className="text-[15px] text-ink-soft">
          This meeting has no report. It appears once the chair has given a
          verdict.{" "}
          <Link
            href={`/meeting/${id}`}
            className="text-ink underline underline-offset-2"
          >
            Open the meeting
          </Link>
        </p>
      </AppPage>
    );
  return <Report data={data} />;
}
