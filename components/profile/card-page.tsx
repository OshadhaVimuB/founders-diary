"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppPage, PageLoading } from "@/components/app/page";
import { btn } from "@/components/landing/ui";
import { useProfile } from "@/components/app/use-profile";
import { loadDiary, type Diary } from "@/lib/diary/api";
import { badgesFor, founderNumber, rarityFor, seatHighlights } from "@/lib/profile/card";
import { parseStats } from "./founder-card-panel";
import { TradingCard, type CardData } from "./trading-card";

// The Founder Trading Card: stats from onboarding, rarity from diary activity
export function CardPage() {
  const { data, error } = useProfile();
  const [diary, setDiary] = useState<Diary | null>(null);
  const [diaryFailed, setDiaryFailed] = useState(false);
  useEffect(() => {
    let live = true;
    loadDiary()
      .then((d) => live && setDiary(d))
      .catch(() => live && setDiaryFailed(true));
    return () => {
      live = false;
    };
  }, []);

  if (!data) return <PageLoading error={error} />;
  const { profile, card } = data;
  if (!card)
    return (
      <AppPage title="Founder Card" intro="Your collectible card from the board.">
        <p className="text-[15px] text-ink-soft">You do not have a card yet.</p>
        <Link href="/profile" className={`${btn.dark} mt-4`}>
          Draft it on your profile
        </Link>
      </AppPage>
    );

  const seed = card.seed ?? profile.id;
  const stats = parseStats(card) ?? {};
  const hi = seatHighlights(diary);
  const view: CardData = {
    name: profile.name ?? "Founder",
    archetype: card.archetype ?? "The Builder",
    sector: profile.sector ?? "",
    stage: profile.companyStage ?? "",
    seed,
    number: founderNumber(seed, card.founderNumber),
    rarity: rarityFor(diary, card.rarity),
    stats,
    signatureMove: card.signatureMove ?? "",
    kryptonite: card.kryptonite ?? "",
    favourite: card.favouriteSeat ?? hi.favourite,
    toughest: card.toughestSeat ?? hi.toughest,
    badges: badgesFor(diary),
  };

  return (
    <AppPage
      title="Founder Card"
      intro="Tilt it, flip it, download it. Rarity rises as you use the diary."
    >
      <TradingCard data={view} />
      {diaryFailed && (
        <p role="alert" className="mt-4 text-center text-[13px] text-ink-soft">
          Your diary did not load, so rarity and badges may be out of date.
        </p>
      )}
    </AppPage>
  );
}
