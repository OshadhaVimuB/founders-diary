import { remove, uploadData } from "aws-amplify/storage";
import { client } from "@/lib/amplify/data";
import type { Schema } from "@/amplify/data/resource";
import { buildProfileContext } from "@/lib/prompts/profile-context";
import { loadProfile, toInput } from "@/lib/profile/api";
import { deleteMeetingData } from "@/lib/meetings/api";
import { deleteDerived } from "@/lib/diary/derived";

export type Entry = Schema["Entry"]["type"];
export type Version = Schema["ProposalVersion"]["type"];
export type BoardConfig = Schema["BoardConfig"]["type"];
export type Strictness = NonNullable<BoardConfig["strictness"]>;

export type Gap = {
  id: string;
  title: string;
  why: string;
  question: string;
  severity: "high" | "medium" | "low";
  seatId: string;
  answer?: string;
};

export type Context = {
  stage: string;
  budget: string;
  teamSize: string;
  targetMarket: string;
  timeline: string;
  reviewGoal: string;
};

export type NewEntry = {
  title: string;
  source:
    | { type: "upload"; file: File; text: string }
    | { type: "text"; html: string; text: string };
  category: string;
  seats: string[];
  strictness: Strictness;
  context: Context;
};

function check<T>(res: { data: T; errors?: readonly { message: string }[] }) {
  if (res.errors?.length) throw new Error(res.errors[0].message);
  return res.data;
}

// AWSJSON can arrive as a string, or a string of a string; unwrap both
export function parseJson<T>(v: unknown, fallback: T): T {
  let out: unknown = v ?? fallback;
  try {
    for (let i = 0; i < 2 && typeof out === "string"; i++)
      out = JSON.parse(out);
  } catch {
    return fallback;
  }
  return (out ?? fallback) as T;
}

const parse = parseJson;

export const parseGaps = (v: unknown) => parse<Gap[]>(v, []);
export const parseContext = (v: unknown) => parse<Partial<Context>>(v, {});

const contextLine = (c: Context) =>
  Object.entries(c)
    .filter(([, v]) => v.trim())
    .map(([k, v]) => `${k}: ${v.trim()}`)
    .join("; ");

// Category guess from the opening of the proposal; null when unsure
export async function classify(text: string): Promise<string | null> {
  try {
    const res = await client.mutations.classifyProposal({
      text: text.slice(0, 6000),
    });
    return res.data ?? null;
  } catch {
    return null;
  }
}

// Runs intake for a version and stores sections, summary and gaps on it
export async function runIntake(entry: Entry, version: Version) {
  const { profile } = await loadProfile().catch(() => ({ profile: null }));
  const res = await client.mutations.runIntake({
    text: version.extractedText ?? "",
    title: entry.title,
    category: entry.category ?? "other",
    context: contextLine({
      ...emptyContext,
      ...parseContext(entry.contextForm),
    }),
    profile: profile ? buildProfileContext(toInput(profile)) : undefined,
  });
  const out = check(res);
  if (!out) throw new Error("Intake returned nothing");
  check(
    await client.models.ProposalVersion.update({
      id: version.id,
      sections: out.sections,
      wordCount: out.wordCount,
      summary: out.summary,
      gaps: JSON.stringify(out.gaps ?? []),
    }),
  );
}

export const emptyContext: Context = {
  stage: "",
  budget: "",
  teamSize: "",
  targetMarket: "",
  timeline: "",
  reviewGoal: "",
};

const safeName = (name: string) =>
  name.replace(/[^\w.-]+/g, "-").slice(-80) || "proposal";

// Creates the entry, stores the file, then runs intake; returns the entry id
export async function createEntry(
  input: NewEntry,
  onStep: (step: string) => void,
): Promise<{ id: string; intakeFailed: boolean }> {
  onStep("Saving your entry");
  const entry = check(
    await client.models.Entry.create({
      title: input.title.trim(),
      category: input.category,
      stage: input.context.stage || null,
      contextForm: JSON.stringify(input.context),
      status: "gapCheck",
    }),
  );
  if (!entry) throw new Error("Could not create the entry");

  let s3Key: string | null = null;
  if (input.source.type === "upload") {
    onStep("Uploading your file");
    const file = input.source.file;
    const res = await uploadData({
      path: ({ identityId }) =>
        `proposals/${identityId}/${entry.id}/v1-${safeName(file.name)}`,
      data: file,
      options: { contentType: file.type || undefined },
    }).result;
    s3Key = res.path;
  }

  const version = check(
    await client.models.ProposalVersion.create({
      entryId: entry.id,
      versionNumber: 1,
      sourceType: input.source.type,
      s3Key,
      fileName: input.source.type === "upload" ? input.source.file.name : null,
      richText: input.source.type === "text" ? input.source.html : null,
      extractedText: input.source.text,
      wordCount: input.source.text.split(/\s+/).filter(Boolean).length,
    }),
  );
  if (!version) throw new Error("Could not save the proposal");

  check(
    await client.models.BoardConfig.create({
      entryId: entry.id,
      seats: input.seats,
      strictness: input.strictness,
    }),
  );
  check(
    await client.models.Entry.update({
      id: entry.id,
      currentVersionId: version.id,
    }),
  );

  onStep("The board is checking for gaps");
  try {
    await runIntake(entry, version);
    return { id: entry.id, intakeFailed: false };
  } catch {
    return { id: entry.id, intakeFailed: true };
  }
}

export async function listEntries(): Promise<Entry[]> {
  const items = check(await client.models.Entry.list({ limit: 200 }));
  return [...items].sort((a, b) =>
    (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""),
  );
}

export async function loadEntry(id: string) {
  const entry = check(await client.models.Entry.get({ id }));
  if (!entry) return null;
  const [versions, configs] = await Promise.all([
    client.models.ProposalVersion.list({ filter: { entryId: { eq: id } } }),
    client.models.BoardConfig.list({ filter: { entryId: { eq: id } } }),
  ]);
  const all = check(versions);
  const version =
    all.find((v) => v.id === entry.currentVersionId) ??
    [...all].sort((a, b) => b.versionNumber - a.versionNumber)[0] ??
    null;
  return {
    entry,
    version,
    versions: [...all].sort((a, b) => a.versionNumber - b.versionNumber),
    config: check(configs)[0] ?? null,
  };
}

// Saves gap answers; finishing marks the entry ready for the board
export async function saveGaps(
  entry: Entry,
  version: Version,
  gaps: Gap[],
  finish: boolean,
) {
  check(
    await client.models.ProposalVersion.update({
      id: version.id,
      gaps: JSON.stringify(gaps),
    }),
  );
  if (finish)
    check(await client.models.Entry.update({ id: entry.id, status: "ready" }));
}

// Deletes the entry, its versions, meetings, board config and stored files
export async function deleteEntry(id: string) {
  const [versions, configs] = await Promise.all([
    client.models.ProposalVersion.list({ filter: { entryId: { eq: id } } }),
    client.models.BoardConfig.list({ filter: { entryId: { eq: id } } }),
  ]);
  const vs = check(versions);
  await Promise.all(vs.map((v) => deleteMeetingData(v.id)));
  await deleteDerived(id);
  await Promise.all(
    vs
      .filter((v) => v.s3Key)
      .map((v) => remove({ path: v.s3Key! }).catch(() => undefined)),
  );
  await Promise.all([
    ...vs.map((v) => client.models.ProposalVersion.delete({ id: v.id })),
    ...check(configs).map((c) =>
      client.models.BoardConfig.delete({ id: c.id }),
    ),
  ]);
  check(await client.models.Entry.delete({ id }));
}
