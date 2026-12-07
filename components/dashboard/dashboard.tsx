"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { isSeatId } from "@/lib/board/seating";
import { seatById } from "@/lib/seats";
import { parseBlindSpots } from "@/lib/profile/api";
import { summarise } from "@/lib/diary/summary";
import { btn, SeatTile } from "@/components/landing/ui";
import { AppPage, Panel } from "@/components/app/page";
import { useProfile } from "@/components/app/use-profile";
import { FounderCardPanel } from "@/components/profile/founder-card-panel";
import { Timeline, trendPoints } from "@/components/diary/diary";
import { ScoreTrend } from "@/components/diary/trend";
import { useDiary } from "@/components/diary/use-diary";
import { NextUp, Skeleton, Stats } from "./overview";
import { Hero } from "./hero";
import { Standing } from "./standing";

const strictnessLabel = {
  mentor: "Mentor",
  balanced: "Balanced",
  shark: "Shark Tank",
};

const link =
  "rounded-md text-[14px] text-ink-soft underline underline-offset-2 hover:text-ink";

const strings = (a?: (string | null)[] | null) =>
  (a ?? []).filter((x): x is string => !!x);

function Commitments({
  items,
  titles,
}: Readonly<{
  items: { id: string; text: string; entryId: string }[];
  titles: Map<string, string>;
}>) {
  return (
    <Panel title="Open commitments" className="h-full">
      {items.length ? (
        <ul className="grid gap-3">
          {items.slice(0, 5).map((c) => (
            <li key={c.id} className="text-[14px] leading-snug">
              <span className="block text-ink">{c.text}</span>
              <Link href={`/entries/${c.entryId}`} className={cn(link, "text-[12px]")}>
                {titles.get(c.entryId) ?? "Entry"}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[14px] leading-relaxed text-ink-soft">
          Commit to a recommendation in a report and it waits here until you
          keep or drop it.
        </p>
      )}
    </Panel>
  );
}

function useStrings() {
  const { data } = useProfile();
  return data;
}

function BoardPanel() {
  const data = useStrings();
  if (!data) return <Skeleton className="h-full min-h-56" />;
  const { profile } = data;
  const seats = strings(profile.recommendedSeats).filter(isSeatId);
  const strictness = strictnessLabel[profile.defaultStrictness ?? "balanced"];
  return (
    <Panel
      title="Your board"
      className="h-full"
      action={
        <Link href="/board" className={link}>
          Change board
        </Link>
      }
    >
      <ul className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
        {seats.map((id) => (
          <li key={id} className="flex items-center gap-3">
            <SeatTile seat={id} size="sm" />
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] text-ink">
                {seatById[id].name}
              </span>
              <span className="block truncate text-[12px] text-ink-soft">
                {seatById[id].focus.slice(0, 2).join(", ")}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 border-t border-border pt-3 text-[13px] text-ink-soft">
        Strictness: <span className="text-ink">{strictness}</span>
      </p>
    </Panel>
  );
}

function About() {
  const data = useStrings();
  if (!data) return <Skeleton className="h-64" />;
  const { profile, card } = data;
  const strengths = strings(profile.strengths);
  const blindSpots = parseBlindSpots(profile.blindSpots);
  return (
    <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
      <div className="grid [&>section]:h-full">
        <FounderCardPanel
          card={card}
          profile={profile}
          action={
            <Link
              href="/profile"
              className="text-[14px] text-paper/80 underline underline-offset-2 hover:text-paper"
            >
              Edit profile
            </Link>
          }
        />
      </div>
      <Panel title="What the board knows about you">
        {strengths.length || blindSpots.length ? (
          <div className="grid gap-5">
            <div>
              <p className="text-[14px] font-medium text-ink">
                Likely strengths
              </p>
              <ul className="mt-2 grid gap-1.5">
                {strengths.map((s) => (
                  <li key={s} className="text-[14px] leading-snug text-ink-soft">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[14px] font-medium text-ink">
                Possible blind spots
              </p>
              <ul className="mt-2 grid gap-1.5">
                {blindSpots.map((b) => (
                  <li
                    key={b.text}
                    className="flex items-start justify-between gap-3 text-[14px] leading-snug text-ink-soft"
                  >
                    {b.text}
                    <span
                      className={cn(
                        "shrink-0 font-mono text-[12px]",
                        b.status === "confirmed"
                          ? "text-vote-kill"
                          : "text-ink-faint",
                      )}
                    >
                      {b.status === "confirmed" ? "Confirmed" : "Hypothesis"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <p className="text-[14px] text-ink-soft">
            Nothing yet. The board builds this from your profile and meetings.{" "}
            <Link href="/profile" className={link}>
              Add strengths
            </Link>
          </p>
        )}
      </Panel>
    </div>
  );
}

export function Dashboard() {
  const { data } = useProfile();
  const { diary, error } = useDiary();
  const summary = useMemo(() => (diary ? summarise(diary) : null), [diary]);
  const points = useMemo(() => (diary ? trendPoints(diary) : []), [diary]);
  const titles = useMemo(
    () => new Map((diary?.entries ?? []).map((e) => [e.entry.id, e.entry.title])),
    [diary],
  );

  const profile = data?.profile;
  const intro = profile
    ? [
        profile.name?.trim(),
        [profile.businessModel, profile.sector].filter(Boolean).join(" "),
        profile.companyStage,
        `${strictnessLabel[profile.defaultStrictness ?? "balanced"]} board`,
      ]
        .filter(Boolean)
        .join(" · ")
    : undefined;

  return (
    <AppPage
      title="Dashboard"
      intro={intro}
      actions={
        <Link href="/entries/new" className={cn(btn.dark, "h-10 lg:hidden")}>
          <Plus className="size-4" aria-hidden />
          New entry
        </Link>
      }
    >
      <div className="grid gap-5">
        {!diary ? (
          error ? (
            <p role="alert" className="text-[15px] text-destructive">
              Could not load your diary. Refresh to try again.
            </p>
          ) : (
            <>
              <Skeleton className="h-28" />
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-[108px]" />
                ))}
              </div>
              <Skeleton className="h-72" />
            </>
          )
        ) : (
          summary && (
            <>
              <Hero
                name={profile?.name}
                hero={summary.hero}
                live={summary.live}
                action={summary.nextUp.find((n) => !n.id.startsWith("m-"))}
                hasEntries={diary.entries.length > 0}
              />
              {summary.nextUp.filter((n) => !n.id.startsWith("m-")).length >
                1 && (
                <NextUp
                  title="Also waiting"
                  items={summary.nextUp
                    .filter((n) => !n.id.startsWith("m-"))
                    .slice(1)}
                />
              )}
              {diary.entries.length > 0 && (
                <>
                  <Stats s={summary} />
                  <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
                    <div className="grid grid-rows-[auto_1fr] gap-5">
                      <Panel
                        title="Your diary"
                        action={
                          <Link href="/entries" className={link}>
                            All entries
                          </Link>
                        }
                      >
                        <Timeline entries={diary.entries.slice(0, 6)} />
                      </Panel>
                      <Commitments
                        items={diary.commitments.filter(
                          (c) => c.status === "open",
                        )}
                        titles={titles}
                      />
                    </div>
                    {summary.hero ? (
                      <Standing hero={summary.hero} />
                    ) : (
                      <Panel title="Where you stand" className="h-full">
                        <p className="text-[14px] leading-relaxed text-ink-soft">
                          Your scores by dimension appear after the first board
                          meeting.
                        </p>
                      </Panel>
                    )}
                  </div>
                  <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
                    <Panel title="Score trend" className="flex flex-col">
                      {points.length >= 2 ? (
                        <ScoreTrend
                          points={points}
                          className="min-h-[220px] flex-1"
                        />
                      ) : (
                        <p className="text-[14px] leading-relaxed text-ink-soft">
                          {points.length
                            ? "One report so far. Revise a proposal and hold another meeting to see the trend."
                            : "Scores appear here after your first board meeting."}
                        </p>
                      )}
                    </Panel>
                    <BoardPanel />
                  </div>
                </>
              )}
            </>
          )
        )}
        <About />
      </div>
    </AppPage>
  );
}
