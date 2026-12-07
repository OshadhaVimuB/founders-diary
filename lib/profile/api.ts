import {
  client,
  type FounderCard,
  type FounderCardDraft,
  type FounderProfile,
} from "@/lib/amplify/data";
import { recommendSeats } from "@/lib/board/seating";
import { emptyProfile, type ProfileInput } from "@/lib/onboarding/schema";
import { buildProfileContext } from "@/lib/prompts/profile-context";

export type BlindSpot = { text: string; status: "hypothesis" | "confirmed" };

// Editable result of the profile reveal step
export type Reveal = {
  archetype: string;
  archetypeTitle: string;
  strengths: string[];
  blindSpots: string[];
  recommendedSeats: string[];
  summary: string;
  signatureMove: string;
  kryptonite: string;
  stats: Record<string, number>;
};

function check<T>(res: { data: T; errors?: readonly { message: string }[] }) {
  if (res.errors?.length) throw new Error(res.errors[0].message);
  return res.data;
}

type Loaded = { profile: FounderProfile | null; card: FounderCard | null };
let pending: Promise<Loaded> | null = null;

// Callers that ask while a load is in flight share it (sidebar and page)
export function loadProfile(): Promise<Loaded> {
  pending ??= Promise.all([
    client.models.FounderProfile.list(),
    client.models.FounderCard.list(),
  ])
    .then(([p, c]) => ({
      profile: check(p)[0] ?? null,
      card: check(c)[0] ?? null,
    }))
    .finally(() => {
      pending = null;
    });
  return pending;
}

const nonEmpty = (a?: string[]) =>
  (a ?? []).map((s) => s.trim()).filter(Boolean);

const clamp = (n: number | null | undefined) =>
  Math.max(0, Math.min(99, Math.round(n ?? 50)));

export async function generateReveal(values: ProfileInput): Promise<Reveal> {
  const res = await client.mutations.generateFounderCard({
    profile: buildProfileContext(values),
  });
  const d: FounderCardDraft = check(res) ?? ({} as FounderCardDraft);
  const clean = (a?: (string | null)[] | null) =>
    (a ?? []).filter((x): x is string => !!x?.trim()).slice(0, 4);
  return {
    archetype: d.archetype ?? "",
    archetypeTitle: d.archetypeTitle ?? "The Builder",
    strengths: clean(d.strengths),
    blindSpots: clean(d.blindSpots),
    recommendedSeats: recommendSeats(
      clean(d.recommendedSeats),
      values.teamRolesCovered,
    ),
    summary: d.summary ?? "",
    signatureMove: d.signatureMove ?? "",
    kryptonite: d.kryptonite ?? "",
    stats: {
      vision: clamp(d.vision),
      build: clamp(d.build),
      money: clamp(d.money),
      market: clamp(d.market),
      hustle: clamp(d.hustle),
      resilience: clamp(d.resilience),
    },
  };
}

function profileFields(values: ProfileInput) {
  return {
    ...values,
    experienceYears: Number(values.experienceYears),
    teamSize: Number(values.teamSize),
    regions: values.regions
      .split(",")
      .map((r) => r.trim())
      .filter(Boolean),
  };
}

// Saves onboarding answers, the reveal and the Founder Card
export async function saveOnboarding(
  values: ProfileInput,
  reveal: Reveal | null,
) {
  const { profile, card } = await loadProfile();
  const record = {
    ...profileFields(values),
    archetype: reveal?.archetype ?? null,
    strengths: nonEmpty(reveal?.strengths),
    blindSpots: JSON.stringify(
      nonEmpty(reveal?.blindSpots).map<BlindSpot>((text) => ({
        text,
        status: "hypothesis",
      })),
    ),
    recommendedSeats:
      reveal?.recommendedSeats ?? recommendSeats([], values.teamRolesCovered),
    summary: reveal?.summary ?? null,
    onboardingCompleted: true,
  };
  if (profile)
    check(
      await client.models.FounderProfile.update({ id: profile.id, ...record }),
    );
  else check(await client.models.FounderProfile.create(record));

  if (reveal) await saveCard(reveal, card?.id);
}

async function saveCard(reveal: Reveal, existingId?: string) {
  const cardRecord = {
    archetype: reveal.archetypeTitle,
    stats: JSON.stringify(reveal.stats),
    signatureMove: reveal.signatureMove,
    kryptonite: reveal.kryptonite,
    rarity: "common" as const,
    seed: crypto.randomUUID(),
    badges: [],
    isPublic: false,
  };
  if (existingId)
    check(await client.models.FounderCard.update({ id: existingId, ...cardRecord }));
  else check(await client.models.FounderCard.create(cardRecord));
}

// Drafts a card for an existing profile; fills only empty profile fields
export async function createCard(profile: FounderProfile) {
  const reveal = await generateReveal(toInput(profile));
  await saveCard(reveal);
  const empty = (a?: (string | null)[] | null) => !a?.filter(Boolean).length;
  check(
    await client.models.FounderProfile.update({
      id: profile.id,
      ...(!profile.archetype && { archetype: reveal.archetype }),
      ...(!profile.summary && { summary: reveal.summary }),
      ...(empty(profile.strengths) && { strengths: nonEmpty(reveal.strengths) }),
      ...(!parseBlindSpots(profile.blindSpots).length && {
        blindSpots: JSON.stringify(
          nonEmpty(reveal.blindSpots).map<BlindSpot>((text) => ({
            text,
            status: "hypothesis",
          })),
        ),
      }),
    }),
  );
}

export async function updateProfile(
  id: string,
  values: ProfileInput,
  extra: {
    strengths?: string[];
    blindSpots?: BlindSpot[];
    recommendedSeats?: string[];
  },
) {
  check(
    await client.models.FounderProfile.update({
      id,
      ...profileFields(values),
      ...(extra.strengths && { strengths: extra.strengths }),
      ...(extra.blindSpots && { blindSpots: JSON.stringify(extra.blindSpots) }),
      ...(extra.recommendedSeats && {
        recommendedSeats: extra.recommendedSeats,
      }),
    }),
  );
}

// Deletes every profile and card record the user owns
export async function deleteProfile() {
  const [p, c] = await Promise.all([
    client.models.FounderProfile.list(),
    client.models.FounderCard.list(),
  ]);
  await Promise.all([
    ...check(p).map((x) => client.models.FounderProfile.delete({ id: x.id })),
    ...check(c).map((x) => client.models.FounderCard.delete({ id: x.id })),
  ]);
}

export function toInput(p: FounderProfile): ProfileInput {
  return {
    ...emptyProfile,
    name: p.name ?? "",
    role: p.role ?? "",
    background: p.background ?? "",
    experienceYears: p.experienceYears ?? 0,
    isRepeatFounder: p.isRepeatFounder ?? false,
    regions: (p.regions ?? []).filter(Boolean).join(", "),
    sector: p.sector ?? "",
    companyStage: p.companyStage ?? "",
    teamSize: p.teamSize ?? 1,
    teamRolesCovered: (p.teamRolesCovered ?? []).filter(
      (x): x is string => !!x,
    ),
    businessModel: p.businessModel ?? "",
    goals: (p.goals ?? []).filter((x): x is string => !!x),
    mainChallenge: p.mainChallenge ?? "",
    successDefinition: p.successDefinition ?? "",
    defaultStrictness: p.defaultStrictness ?? "balanced",
    detailLevel: p.detailLevel ?? "quick",
    jargonLevel: p.jargonLevel ?? "plain",
  };
}

export function parseBlindSpots(v: unknown): BlindSpot[] {
  try {
    const arr = typeof v === "string" ? JSON.parse(v) : v;
    return Array.isArray(arr) ? arr.filter((b) => b?.text) : [];
  } catch {
    return [];
  }
}
