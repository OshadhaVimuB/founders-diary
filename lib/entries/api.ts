import { api, backend, check } from "@/lib/backend/client";
import { fromRow, fromRows, toRow } from "@/lib/db/models";
import type { BoardConfig, Entry, Strictness, Version } from "@/lib/db/models";
import { buildProfileContext } from "@/lib/prompts/profile-context";
import { loadProfile, toInput } from "@/lib/profile/api";

export type { BoardConfig, Entry, Strictness, Version };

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

// jsonb arrives parsed; older values may be a string, or a string of a string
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
    const res = await api<{ category: string | null }>("/api/intake/classify", {
      text: text.slice(0, 6000),
    });
    return res.category ?? null;
  } catch {
    return null;
  }
}

// Runs intake for a version and stores sections, summary and gaps on it
export async function runIntake(entry: Entry, version: Version) {
  const { profile } = await loadProfile().catch(() => ({ profile: null }));
  const out = await api<{
    sections: unknown;
    wordCount: number;
    summary: string | null;
    gaps: Gap[];
  }>("/api/intake/run", {
    text: version.extractedText ?? "",
    title: entry.title,
    category: entry.category ?? "other",
    context: contextLine({
      ...emptyContext,
      ...parseContext(entry.contextForm),
    }),
    profile: profile ? buildProfileContext(toInput(profile)) : undefined,
  });
  check(
    await backend()
      .from("proposal_versions")
      .update(
        toRow({
          sections: out.sections,
          wordCount: out.wordCount,
          summary: out.summary,
          gaps: out.gaps ?? [],
        }),
      )
      .eq("id", version.id),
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

// Uploads the original file to S3 through a presigned URL; returns its key
export async function uploadFile(entryId: string, file: File, versionNumber = 1) {
  const { url, key } = await api<{ url: string; key: string }>("/api/uploads", {
    entryId,
    versionNumber,
    fileName: file.name,
    contentType: file.type || "application/octet-stream",
    size: file.size,
  });
  const res = await fetch(url, {
    method: "PUT",
    body: file,
    headers: { "content-type": file.type || "application/octet-stream" },
  });
  if (!res.ok) throw new Error("The file upload failed");
  return key;
}

// A short-lived link to download the original upload
export async function fileUrl(key: string) {
  const { url } = await api<{ url: string }>("/api/uploads/download", { key });
  return url;
}

// Creates the entry, stores the file, then runs intake; returns the entry id
export async function createEntry(
  input: NewEntry,
  onStep: (step: string) => void,
): Promise<{ id: string; intakeFailed: boolean }> {
  onStep("Saving your entry");
  const db = backend();
  const entry = fromRow<Entry>(
    check(
      await db
        .from("entries")
        .insert(
          toRow({
            title: input.title.trim(),
            category: input.category,
            stage: input.context.stage || null,
            contextForm: input.context,
            status: "gapCheck",
          }),
        )
        .select()
        .single(),
    ),
  );

  let s3Key: string | null = null;
  if (input.source.type === "upload") {
    onStep("Uploading your file");
    s3Key = await uploadFile(entry.id, input.source.file);
  }

  const version = fromRow<Version>(
    check(
      await db
        .from("proposal_versions")
        .insert(
          toRow({
            entryId: entry.id,
      versionNumber: 1,
      sourceType: input.source.type,
      s3Key,
      fileName: input.source.type === "upload" ? input.source.file.name : null,
      richText: input.source.type === "text" ? input.source.html : null,
      extractedText: input.source.text,
            wordCount: input.source.text.split(/\s+/).filter(Boolean).length,
          }),
        )
        .select()
        .single(),
    ),
  );

  check(
    await db.from("board_configs").insert(
      toRow({
        entryId: entry.id,
        seats: input.seats,
        strictness: input.strictness,
      }),
    ),
  );
  check(
    await db
      .from("entries")
      .update({ current_version_id: version.id })
      .eq("id", entry.id),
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
  const rows = check(
    await backend()
      .from("entries")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(200),
  );
  return fromRows<Entry>(rows);
}

export async function loadEntry(id: string) {
  const db = backend();
  const [e, versions, configs] = await Promise.all([
    db.from("entries").select("*").eq("id", id).maybeSingle(),
    db
      .from("proposal_versions")
      .select("*")
      .eq("entry_id", id)
      .order("version_number"),
    db.from("board_configs").select("*").eq("entry_id", id),
  ]);
  const row = check(e);
  if (!row) return null;
  const entry = fromRow<Entry>(row);
  const all = fromRows<Version>(check(versions));
  const version =
    all.find((v) => v.id === entry.currentVersionId) ?? all.at(-1) ?? null;
  return {
    entry,
    version,
    versions: all,
    config: fromRows<BoardConfig>(check(configs))[0] ?? null,
  };
}

// Saves gap answers; finishing marks the entry ready for the board
export async function saveGaps(
  entry: Entry,
  version: Version,
  gaps: Gap[],
  finish: boolean,
) {
  const db = backend();
  check(await db.from("proposal_versions").update({ gaps }).eq("id", version.id));
  if (finish)
    check(await db.from("entries").update({ status: "ready" }).eq("id", entry.id));
}

// Deletes the entry; its versions, meetings, memory and files go with it
export async function deleteEntry(id: string) {
  await api("/api/entries/delete", { id });
}
