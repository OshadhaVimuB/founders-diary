"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { isSeatId } from "@/lib/board/seating";
import { seatById } from "@/lib/seats";
import { useHydrated } from "@/lib/use-hydrated";
import { parseBlindSpots } from "@/lib/profile/api";
import { SeatTile } from "@/components/landing/ui";
import { AppPage, PageLoading, Panel } from "@/components/app/page";
import { useProfile } from "@/components/app/use-profile";
import { FounderCardPanel } from "@/components/profile/founder-card-panel";
import { EntryList, useEntries } from "@/components/entries/entry-list";

const strictnessLabel = {
  mentor: "Mentor",
  balanced: "Balanced",
  shark: "Shark Tank",
};

const link =
  "rounded-md text-[14px] text-ink-soft underline underline-offset-2 hover:text-ink";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

const strings = (a?: (string | null)[] | null) =>
  (a ?? []).filter((x): x is string => !!x);

export function Dashboard() {
  const { data, error } = useProfile();
  const { entries } = useEntries();
  const hydrated = useHydrated();

  if (!data) return <PageLoading error={error} />;
  const { profile, card } = data;

  const firstName = profile.name?.trim().split(/\s+/)[0];
  const seats = strings(profile.recommendedSeats).filter(isSeatId);
  const strengths = strings(profile.strengths);
  const blindSpots = parseBlindSpots(profile.blindSpots);
  const strictness = strictnessLabel[profile.defaultStrictness ?? "balanced"];
  const facts = [
    [profile.businessModel, profile.sector].filter(Boolean).join(" "),
    profile.companyStage,
    `${strictness} board`,
  ].filter(Boolean);

  return (
    <AppPage
      title={`${hydrated ? greeting() : "Welcome"}${firstName ? `, ${firstName}` : ""}`}
      intro={facts.join(" · ")}
    >
      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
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

        <Panel
          title="Your board"
          action={
            <Link href="/board" className={link}>
              Change board
            </Link>
          }
        >
          <ul className="grid gap-1">
            {seats.map((id) => (
              <li key={id} className="flex items-center gap-3 py-1.5">
                <SeatTile seat={id} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] text-ink">
                    {seatById[id].name}
                  </span>
                  <span className="block truncate text-[12px] text-ink-soft">
                    {seatById[id].focus.slice(0, 3).join(", ")}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-border pt-3 text-[13px] text-ink-soft">
            Strictness: <span className="text-ink">{strictness}</span>
          </p>
        </Panel>

        <Panel title="What the board knows about you" className="lg:col-span-2">
          {strengths.length || blindSpots.length ? (
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <p className="text-[13px] font-medium text-vote-go">
                  Likely strengths
                </p>
                <ul className="mt-2 grid gap-2">
                  {strengths.map((s) => (
                    <li key={s} className="text-[14px] leading-snug text-ink">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[13px] font-medium text-vote-revise">
                  Possible blind spots
                </p>
                <ul className="mt-2 grid gap-2">
                  {blindSpots.map((b) => (
                    <li
                      key={b.text}
                      className="flex items-start justify-between gap-3 text-[14px] leading-snug text-ink"
                    >
                      {b.text}
                      <span
                        className={cn(
                          "shrink-0 rounded-md px-1.5 py-0.5 text-[11px]",
                          b.status === "confirmed"
                            ? "bg-tint-blush text-vote-kill"
                            : "bg-paper text-ink-soft",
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

        <Panel
          title="Your diary"
          className="lg:col-span-2"
          action={
            entries?.length ? (
              <Link href="/entries" className={link}>
                All entries
              </Link>
            ) : undefined
          }
        >
          {entries ? (
            <EntryList entries={entries} limit={5} />
          ) : (
            <p className="text-[14px] text-ink-soft">Loading entries</p>
          )}
        </Panel>
      </div>
    </AppPage>
  );
}
