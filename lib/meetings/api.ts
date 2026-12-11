import { api, backend, check } from "@/lib/backend/client";
import { fromRow, fromRows } from "@/lib/db/models";
import type {
  BoardConfig,
  Meeting,
  MeetingMode,
  Message,
  Report,
  SeatReview,
  Vote,
} from "@/lib/db/models";
import { parseJson, type Entry, type Version } from "@/lib/entries/api";
import { seatName } from "@/lib/entries/categories";
import type { Dimension } from "@/lib/scoring";

export type { Meeting, Message, Report, SeatReview, Vote };
export type Mode = MeetingMode;
export { check };

export type ScoreChange = {
  dimension: Dimension;
  from: number;
  to: number;
  reason?: string;
};

export type AgendaItem = {
  id: string;
  dimension: Dimension;
  high: string;
  low: string;
  highScore: number;
  lowScore: number;
  gap: number;
  status: "open" | "done";
};

export type Recommendation = {
  text: string;
  seatId?: string;
  impact: string;
  effort: string;
};

export const MAX_FOUNDER_MESSAGES = 20;

export const byTime = <T extends { createdAt?: string | null }>(a: T, b: T) =>
  (a.createdAt ?? "").localeCompare(b.createdAt ?? "");

export const parseChanges = (v: unknown) => {
  const out = parseJson<unknown>(v, []);
  return Array.isArray(out) ? (out as ScoreChange[]) : [];
};
export const parseAgenda = (v: unknown) => {
  const out = parseJson<unknown>(v, []);
  return Array.isArray(out) ? (out as AgendaItem[]) : [];
};

// Creates the meeting on the server; the meeting page then drives it step by step
export async function startMeeting(
  entry: Entry,
  version: Version,
  mode: Mode,
): Promise<string> {
  const { id } = await api<{ id: string }>("/api/meetings", {
    entryId: entry.id,
    versionId: version.id,
    mode,
  });
  return id;
}

export async function listMeetings(entryId: string) {
  const rows = check(
    await backend()
      .from("meetings")
      .select("*")
      .eq("entry_id", entryId)
      .order("created_at", { ascending: false }),
  );
  return fromRows<Meeting>(rows);
}

export type MeetingData = {
  meeting: Meeting;
  entry: Entry | null;
  version: Version | null;
  seats: string[];
  messages: Message[];
  reviews: SeatReview[];
  votes: Vote[];
  report: Report | null;
};

// Live parts of a meeting, reloaded while the meeting runs
export async function loadLive(id: string) {
  const db = backend();
  const [meeting, messages, reviews, votes, reports] = await Promise.all([
    db.from("meetings").select("*").eq("id", id).maybeSingle(),
    db.from("debate_messages").select("*").eq("meeting_id", id).order("seq"),
    db.from("seat_reviews").select("*").eq("meeting_id", id),
    db.from("votes").select("*").eq("meeting_id", id),
    db.from("board_reports").select("*").eq("meeting_id", id).limit(1),
  ]);
  const row = check(meeting);
  return {
    meeting: row ? fromRow<Meeting>(row) : null,
    messages: fromRows<Message>(check(messages)),
    reviews: fromRows<SeatReview>(check(reviews)),
    votes: fromRows<Vote>(check(votes)),
    report: fromRows<Report>(check(reports))[0] ?? null,
  };
}

export async function loadMeeting(id: string): Promise<MeetingData | null> {
  const live = await loadLive(id);
  if (!live.meeting) return null;
  const db = backend();
  const v = check(
    await db
      .from("proposal_versions")
      .select("*")
      .eq("id", live.meeting.versionId)
      .maybeSingle(),
  );
  const version = v ? fromRow<Version>(v) : null;
  const [e, configs] = version
    ? await Promise.all([
        db.from("entries").select("*").eq("id", version.entryId).maybeSingle(),
        db.from("board_configs").select("*").eq("entry_id", version.entryId),
      ])
    : [null, null];
  const entryRow = e ? check(e) : null;
  const config = configs ? fromRows<BoardConfig>(check(configs))[0] : undefined;
  const seats = (config?.seats ?? []).filter((s): s is string => !!s);
  return {
    ...live,
    meeting: live.meeting,
    entry: entryRow ? fromRow<Entry>(entryRow) : null,
    version,
    seats,
  };
}

// Runs the meeting's next step on the server; tells the page when to ask again
export async function stepMeeting(id: string) {
  return api<{ status: string; nextInMs: number }>(`/api/meetings/${id}/step`, {});
}

// "@CFO" or "@SupplyChain" style handle for a seat
export const handle = (seatId: string) =>
  `@${seatName(seatId).replace(/\s+/g, "")}`;

export function mentionsIn(text: string, seats: string[]) {
  const lower = text.toLowerCase();
  return seats.filter((s) => lower.includes(handle(s).toLowerCase()));
}

export async function sendFounderMessage(
  meeting: Meeting,
  content: string,
  seats: string[],
  replyToId?: string,
) {
  const db = backend();
  const msg = check(
    await db
      .from("debate_messages")
      .insert({
        meeting_id: meeting.id,
        version_id: meeting.versionId,
        author_type: "founder",
        kind: "founder",
        content: content.trim().slice(0, 1200),
        mentions: mentionsIn(content, seats),
        reply_to_id: replyToId ?? null,
      })
      .select()
      .single(),
  );
  check(
    await db
      .from("meetings")
      .update({ founder_interjections: (meeting.founderInterjections ?? 0) + 1 })
      .eq("id", meeting.id),
  );
  return fromRow<Message>(msg);
}

export async function updateMeeting(
  id: string,
  patch: Partial<Pick<Meeting, "state" | "mode" | "nextTopic">>,
) {
  const row: Record<string, unknown> = {};
  if (patch.state !== undefined) row.state = patch.state;
  if (patch.mode !== undefined) row.mode = patch.mode;
  if (patch.nextTopic !== undefined) row.next_topic = patch.nextTopic;
  const out = check(
    await backend().from("meetings").update(row as never).eq("id", id).select().single(),
  );
  return fromRow<Meeting>(out);
}

export const parseRecommendations = (v: unknown) => {
  const out = parseJson<unknown>(v, []);
  return Array.isArray(out) ? (out as Recommendation[]) : [];
};
