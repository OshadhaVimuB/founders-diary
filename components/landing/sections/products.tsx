"use client";

import {
  AtSign,
  BookOpen,
  Brain,
  CheckCheck,
  FileSearch,
  Gauge,
  Grid3x3,
  ListChecks,
  MessagesSquare,
  ThumbsUp,
  TrendingUp,
  Vote,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { site } from "@/lib/site";
import { seatById, type SeatId } from "@/lib/seats";
import { sampleFindings, sampleProposal } from "@/lib/demo/sample-report";
import { Msg, VoteTiles, Window, You } from "../panel-kit";
import { ProductSection } from "../product-section";
import { SeatTile } from "../ui";

// Meeting

const meetingTabs = [
  {
    id: "thread",
    label: "Live debate",
    icon: MessagesSquare,
    panel: (
      <Window title="Board meeting · Afterword v1">
        <div className="flex flex-col gap-4">
          <Msg
            seat="ceo"
            text="Clear pain, crowded market. Why switch from the notes your video tool already writes?"
          />
          <Msg
            seat="cfo"
            quote="£12 a seat a month, unlimited calls"
            text="Each call hour costs about £0.40. Past 30 hours a month, a seat loses money."
          />
          <You text="@CFO agencies bill by the hour, so our notes double as timesheets." />
          <p className="flex items-center gap-2 text-[13px]">
            <SeatTile seat="cto" size="xs" />
            <span className="busy">CTO is typing a reply…</span>
          </p>
        </div>
      </Window>
    ),
  },
  {
    id: "mention",
    label: "Mentions",
    icon: AtSign,
    panel: (
      <Window title="Your message">
        <div className="rounded-xl border border-border px-3 py-2.5 text-[14px] text-ink">
          <span className="font-medium text-seat-cto">@CT</span>
          <span
            className="ml-px inline-block h-4 w-px translate-y-0.5 bg-ink"
            style={{ animation: "blink 1s steps(1) infinite" }}
          />
        </div>
        <ul className="mt-2 overflow-hidden rounded-xl border border-border text-[13px]">
          {(["cto", "customer", "cmo"] as SeatId[]).map((id, i) => (
            <li
              key={id}
              className={cn(
                "flex items-center gap-2.5 px-3 py-2",
                i === 0 && "bg-paper",
              )}
            >
              <SeatTile seat={id} size="xs" />
              <span className="text-ink">{seatById[id].name}</span>
              <span className="text-ink-soft">{seatById[id].role}</span>
            </li>
          ))}
        </ul>
      </Window>
    ),
  },
  {
    id: "score",
    label: "Live scores",
    icon: Gauge,
    panel: (
      <Window title="Scores, live">
        <ul className="flex flex-col gap-3">
          {[
            ["Financials", 48, 61],
            ["Feasibility", 66, 66],
            ["Risk", 52, 49],
          ].map(([k, a, b]) => (
            <li
              key={k as string}
              className="flex items-center gap-3 text-[14px]"
            >
              <span className="w-24 text-ink-soft">{k}</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-paper">
                <span
                  className="block h-full rounded-full bg-ink"
                  style={{ width: `${b}%` }}
                />
              </span>
              <span className="w-16 text-right font-mono text-[13px]">
                {a !== b && (
                  <span className="mr-1.5 text-ink-faint line-through">
                    {a}
                  </span>
                )}
                <span
                  className={cn(
                    (b as number) > (a as number)
                      ? "text-vote-go"
                      : (b as number) < (a as number)
                        ? "text-vote-kill"
                        : "text-ink",
                  )}
                >
                  {b}
                </span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex items-center gap-2 rounded-lg bg-tint-mint px-3 py-2 text-[13px] text-ink">
          <TrendingUp className="size-4" /> Your timesheet answer moved
          Financials +13
        </p>
      </Window>
    ),
  },
  {
    id: "vote",
    label: "The vote",
    icon: Vote,
    panel: (
      <Window title="Motion recorded · 19:08">
        <VoteTiles go={2} revise={4} kill={1} />
        <p className="mt-4 text-[14px] leading-snug text-ink">
          Revise. Cap hours per seat, add a consent flow, prove the action items
          are right, then bring it back.
        </p>
      </Window>
    ),
  },
];

export function MeetingSection() {
  return (
    <ProductSection
      id="meeting"
      eyebrow="Board meeting"
      title={
        <>
          Sit in while seven seats
          <br className="hidden sm:block" /> argue about your idea
        </>
      }
      text="Each seat reviews alone, then they debate in a live thread. Answer a seat, and watch the scores move before the board calls the vote."
      tabs={meetingTabs}
      cta={{ label: "Hold a meeting", href: "/signup" }}
      tint="linear-gradient(135deg, #c9d9ff 0%, #e4d7ff 45%, #ffd9e6 100%)"
    />
  );
}

// Report

const finding = sampleFindings[1];
const evidence = sampleProposal.find((s) => s.id === finding.evidence);

const riskTags: Record<string, string> = {
  "3-3": "Privacy",
  "3-2": "Unit cost",
  "2-2": "Van capacity",
  "1-3": "Copycats",
};

const reportTabs = [
  {
    id: "findings",
    label: "Findings",
    icon: FileSearch,
    panel: (
      <Window title="Board report · Afterword v1">
        <p className="text-[14px] leading-relaxed text-ink-soft">
          Afterword writes notes and action items from team calls.{" "}
          <mark className="rounded bg-tint-blush px-0.5 text-ink shadow-[inset_0_-2px_0_var(--seat-cfo)]">
            {evidence?.text}
          </mark>
        </p>
        <div className="mt-4 rounded-xl bg-paper p-3">
          <p className="font-mono text-[11px] text-ink-soft uppercase">
            {finding.type}
          </p>
          <p className="mt-1 text-[14px] text-ink">{finding.text}</p>
          <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-ink-soft">
            <SeatTile seat="cfo" size="xs" /> CFO · High confidence
          </p>
        </div>
      </Window>
    ),
  },
  {
    id: "scores",
    label: "Scores",
    icon: Gauge,
    panel: (
      <Window title="Scores · overall 58">
        <ul className="grid grid-cols-2 gap-2">
          {[
            ["Problem", 78],
            ["Market", 62],
            ["Feasibility", 66],
            ["Financials", 48],
            ["Risk", 52],
            ["Team", 70],
          ].map(([k, v]) => (
            <li key={k as string} className="rounded-xl bg-paper p-3">
              <p className="text-[12px] text-ink-soft">{k}</p>
              <p className="font-heading text-[26px] leading-none text-ink">
                {v}
              </p>
            </li>
          ))}
        </ul>
      </Window>
    ),
  },
  {
    id: "risks",
    label: "Risk map",
    icon: Grid3x3,
    panel: (
      <Window title="Risk heatmap">
        <div className="grid grid-cols-3 gap-1.5">
          {[3, 2, 1].flatMap((im) =>
            [1, 2, 3].map((l) => {
              const tag = riskTags[`${im}-${l}`];
              return (
                <div
                  key={`${im}-${l}`}
                  className="flex h-16 items-end rounded-lg p-1.5"
                  style={{
                    background: `color-mix(in srgb, var(--signal) ${im * l * 6}%, var(--paper-deep))`,
                  }}
                >
                  {tag && (
                    <span className="rounded bg-white px-1.5 py-0.5 text-[11px] text-ink">
                      {tag}
                    </span>
                  )}
                </div>
              );
            }),
          )}
        </div>
        <p className="mt-2 text-center text-[11px] text-ink-soft">
          Likelihood → · Impact ↑
        </p>
      </Window>
    ),
  },
  {
    id: "next",
    label: "Next steps",
    icon: ListChecks,
    panel: (
      <Window title="Recommendations">
        <ol className="flex flex-col divide-y divide-border">
          {[
            ["Cap plans at 20 call hours", "High impact · Low effort"],
            ["Add a consent flow", "High impact · Medium effort"],
            ["Measure action-item accuracy", "Medium impact · Low effort"],
          ].map(([t, m], i) => (
            <li key={t} className="flex gap-3 py-2.5">
              <span className="font-mono text-[12px] text-ink-faint">
                0{i + 1}
              </span>
              <span>
                <span className="block text-[14px] text-ink">{t}</span>
                <span className="text-[12px] text-ink-soft">{m}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-[11px] text-ink-soft">{site.disclaimer}</p>
      </Window>
    ),
  },
];

export function ReportSection() {
  return (
    <ProductSection
      id="report"
      eyebrow="Board report"
      title="A ruling backed by your own words"
      text="SWOT, risks, questions, scores and next steps. Every finding links to the sentence in your proposal it came from."
      tabs={reportTabs}
      cta={{ label: "See a report", href: "/signup" }}
      tint="linear-gradient(135deg, #ffe0c9 0%, #ffd0de 50%, #e6dcff 100%)"
      below={
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div className="flex items-center justify-between gap-4 rounded-[20px] bg-white p-6">
            <div>
              <h3 className="text-[20px] tracking-[-0.03em] text-ink">
                Riskiest assumption
              </h3>
              <p className="mt-1 text-[15px] text-ink-soft">
                The one belief the plan depends on most
              </p>
            </div>
            <span className="rounded-lg bg-tint-butter px-3 py-2 text-[13px] text-ink">
              Students pay monthly
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 rounded-[20px] bg-white p-6">
            <div>
              <h3 className="text-[20px] tracking-[-0.03em] text-ink">
                Dissent map
              </h3>
              <p className="mt-1 text-[15px] text-ink-soft">
                Where the seats disagreed, and why
              </p>
            </div>
            <span className="flex -space-x-1.5">
              {(["cfo", "cto", "customer"] as SeatId[]).map((s) => (
                <SeatTile
                  key={s}
                  seat={s}
                  size="sm"
                  className="ring-2 ring-white"
                />
              ))}
            </span>
          </div>
        </div>
      }
    />
  );
}

// Diary

const diaryTabs = [
  {
    id: "history",
    label: "Versions",
    icon: BookOpen,
    panel: (
      <Window title="Afterword · diary">
        <ol className="flex flex-col gap-3">
          {[
            ["v1", "First pitch", 54, "bg-tint-blush"],
            ["v2", "Capped hours at 20", 63, "bg-tint-butter"],
            ["v3", "Consent flow added", 71, "bg-tint-mint"],
          ].map(([v, t, s, c]) => (
            <li key={v as string} className="flex items-center gap-3">
              <span
                className={cn(
                  "grid size-9 place-items-center rounded-lg font-mono text-[12px] text-ink",
                  c as string,
                )}
              >
                {v}
              </span>
              <span className="flex-1 text-[14px] text-ink">{t}</span>
              <span className="font-heading text-[22px] text-ink">{s}</span>
            </li>
          ))}
        </ol>
      </Window>
    ),
  },
  {
    id: "memory",
    label: "Memory",
    icon: Brain,
    panel: (
      <Window title="Board meeting · Afterword v3">
        <div className="flex flex-col gap-4">
          <Msg
            seat="ceo"
            text="Last month you said agencies were only the first step. Are in-house teams still the plan?"
          />
          <Msg
            seat="investor"
            text="Two Revise votes in a row. What changed this time?"
          />
        </div>
      </Window>
    ),
  },
  {
    id: "commitments",
    label: "Commitments",
    icon: CheckCheck,
    panel: (
      <Window title="Commitments from v1">
        <ul className="flex flex-col gap-2.5">
          {[
            ["Add a consent flow", true],
            ["Cap hours per seat", true],
            ["Measure action-item accuracy", false],
          ].map(([t, done]) => (
            <li
              key={t as string}
              className="flex items-center gap-2.5 text-[14px]"
            >
              <span
                className={cn(
                  "grid size-5 place-items-center rounded-md",
                  done ? "bg-ink text-paper" : "border border-input",
                )}
              >
                {done && <CheckCheck className="size-3" />}
              </span>
              <span className={done ? "text-ink" : "text-ink-soft"}>{t}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[12px] text-ink-soft">
          2 of 3 kept · the board will ask about the third
        </p>
      </Window>
    ),
  },
  {
    id: "ratings",
    label: "Learning",
    icon: ThumbsUp,
    panel: (
      <Window title="Rate this finding">
        <Msg
          seat="cmo"
          text="Your niche is narrower than you think: agencies that bill by the hour."
        />
        <div className="mt-4 flex flex-wrap gap-1.5 pl-8">
          {["Useful", "Wrong", "Already knew"].map((r, i) => (
            <span
              key={r}
              className={cn(
                "rounded-full border px-3 py-1 text-[12px]",
                i === 0
                  ? "border-ink bg-ink text-paper"
                  : "border-border text-ink-soft",
              )}
            >
              {r}
            </span>
          ))}
        </div>
      </Window>
    ),
  },
];

export function DiarySection() {
  return (
    <ProductSection
      id="diary"
      eyebrow="Founder diary"
      title="A board that remembers, and gets smarter"
      aside={
        <dl className="flex gap-10 lg:justify-self-end">
          {[
            ["+17", "points from v1 to v3"],
            ["2 of 3", "promises kept"],
          ].map(([a, b]) => (
            <div key={b} className="border-l border-border pl-4">
              <dt className="font-heading text-[28px] leading-none text-ink">
                {a}
              </dt>
              <dd className="mt-1 text-[14px] text-ink-soft">{b} · sample</dd>
            </div>
          ))}
        </dl>
      }
      tabs={diaryTabs}
      cta={{ label: "Start your diary", href: "/signup" }}
      tint="linear-gradient(135deg, #d4f0e0 0%, #d7e8ff 55%, #efe2ff 100%)"
    />
  );
}
