import type { FounderCard, FounderProfile } from "@/lib/amplify/data";
import { DraftCardButton } from "./draft-card-button";

const statOrder = [
  "vision",
  "build",
  "money",
  "market",
  "hustle",
  "resilience",
];

export function parseStats(
  card: FounderCard | null,
): Record<string, number> | null {
  if (!card?.stats) return null;
  try {
    const s =
      typeof card.stats === "string" ? JSON.parse(card.stats) : card.stats;
    return s && typeof s === "object" ? (s as Record<string, number>) : null;
  } catch {
    return null;
  }
}

// The ink Founder Card, shared by the dashboard and the profile page
export function FounderCardPanel({
  card,
  profile,
  action,
}: Readonly<{
  card: FounderCard | null;
  profile: FounderProfile;
  action?: React.ReactNode;
}>) {
  const stats = parseStats(card);
  // The strongest stat carries the accent
  const topStat = stats
    ? statOrder.reduce((a, k) => ((stats[k] ?? 0) > (stats[a] ?? 0) ? k : a))
    : "";
  if (!card)
    return (
      <section
        aria-label="Founder Card"
        className="flex flex-col justify-between gap-6 rounded-[16px] border border-border bg-card p-6"
      >
        <div>
          <p className="text-[13px] text-ink-soft">Founder Card</p>
          <p className="mt-1 text-[24px] leading-8 font-semibold tracking-[-0.025em] text-ink">
            No card yet
          </p>
          <p className="mt-2 max-w-[420px] text-[14px] text-ink-soft">
            The board drafts your archetype, stats, strengths and blind spots
            from your profile. Edit or remove anything after.
          </p>
        </div>
        <DraftCardButton profile={profile} />
      </section>
    );
  return (
    <section
      aria-label="Founder Card"
      className="grid gap-6 rounded-[16px] bg-ink p-6 text-paper sm:grid-cols-[1fr_220px]"
    >
      <div className="flex min-w-0 flex-col">
        <p className="text-[13px] text-paper/60">Founder Card</p>
        <p className="mt-1 text-[32px] leading-none font-semibold tracking-[-0.03em]">
          {card?.archetype ?? "No card yet"}
        </p>
        {profile.archetype && (
          <p className="mt-2 text-[14px] text-paper/80">{profile.archetype}</p>
        )}
        {(card?.signatureMove || card?.kryptonite) && (
          <dl className="mt-4 grid gap-2 text-[13px]">
            {card?.signatureMove && (
              <div>
                <dt className="text-paper/55">Signature move</dt>
                <dd>{card.signatureMove}</dd>
              </div>
            )}
            {card?.kryptonite && (
              <div>
                <dt className="text-paper/55">Kryptonite</dt>
                <dd>{card.kryptonite}</dd>
              </div>
            )}
          </dl>
        )}
        {action && <div className="mt-auto pt-5">{action}</div>}
      </div>
      {stats && (
        <ul className="grid content-start gap-2">
          {statOrder
            .filter((k) => typeof stats[k] === "number")
            .map((k) => {
              const top = k === topStat;
              return (
                <li key={k} className="text-[12px]">
                  <span className="flex justify-between text-paper/70 capitalize">
                    {k}
                    <span className="tabular text-paper">{stats[k]}</span>
                  </span>
                  <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-paper/15">
                    <span
                      className={
                        top
                          ? "block h-full rounded-full bg-signal"
                          : "block h-full rounded-full bg-paper/55"
                      }
                      style={{ width: `${stats[k]}%` }}
                    />
                  </span>
                </li>
              );
            })}
        </ul>
      )}
    </section>
  );
}
