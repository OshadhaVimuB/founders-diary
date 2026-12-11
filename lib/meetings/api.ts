import { client } from "@/lib/amplify/data";
import type { Schema } from "@/amplify/data/resource";
import { parseJson, type Entry, type Version } from "@/lib/entries/api";
import { seatName } from "@/lib/entries/categories";
import type { Dimension } from "@/lib/scoring";

export type Meeting = Schema["Meeting"]["type"];
export type Message = Schema["DebateMessage"]["type"];
export type SeatReview = Schema["SeatReview"]["type"];
export type Vote = Schema["Vote"]["type"];
export type Report = Schema["BoardReport"]["type"];
export type Mode = NonNullable<Meeting["mode"]>;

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

export function check<T>(res: { data: T; errors?: readonly { message: string }[] }) {
  if (res.errors?.length) throw new Error(res.errors[0].message);
  return res.data;
}

export async function listAll<T>(
  fetch: (nextToken?: string | null) => Promise<{
    data: T[];
    nextToken?: string | null;
    errors?: readonly { message: string }[];
  }>,
) {
  const out: T[] = [];
  let token: string | null | undefined;
  do {
    const res = await fetch(token);
    out.push(...check(res));
    token = res.nextToken;
  } while (token);
  return out;
}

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

// Creates the meeting record, then starts the orchestrator in the background
export async function startMeeting(
  entry: Entry,
  version: Version,
  mode: Mode,
): Promise<string> {
  const meeting = check(
    await client.models.Meeting.create({
      versionId: version.id,
      entryId: entry.id,
      mode,
      state: "running",
      stage: "queued",
      founderInterjections: 0,
    }),
  );
  if (!meeting) throw new Error("Could not create the meeting");
  check(await client.mutations.runBoardMeeting({ meetingId: meeting.id }));
  return meeting.id;
}

export async function listMeetings(entryId: string) {
  const items = await listAll((nextToken) =>
    client.models.Meeting.list({
      filter: { entryId: { eq: entryId } },
      nextToken,
    }),
  );
  return items.sort(byTime).reverse();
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

// Live parts of a meeting, reloaded by polling and subscriptions
export async function loadLive(id: string) {
  const [meeting, messages, reviews, votes, reports] = await Promise.all([
    client.models.Meeting.get({ id }).then(check),
    listAll((nextToken) =>
      client.models.DebateMessage.list({
        filter: { meetingId: { eq: id } },
        limit: 500,
        nextToken,
      }),
    ),
    listAll((nextToken) =>
      client.models.SeatReview.list({
        filter: { meetingId: { eq: id } },
        nextToken,
      }),
    ),
    listAll((nextToken) =>
      client.models.Vote.list({ filter: { meetingId: { eq: id } }, nextToken }),
    ),
    listAll((nextToken) =>
      client.models.BoardReport.list({
        filter: { meetingId: { eq: id } },
        nextToken,
      }),
    ),
  ]);
  return {
    meeting,
    messages: messages.sort(byTime),
    reviews,
    votes,
    report: reports[0] ?? null,
  };
}

export async function loadMeeting(id: string): Promise<MeetingData | null> {
  const live = await loadLive(id);
  if (!live.meeting) return null;
  const version = check(
    await client.models.ProposalVersion.get({ id: live.meeting.versionId }),
  );
  const [entry, configs] = version
    ? await Promise.all([
        client.models.Entry.get({ id: version.entryId }).then(check),
        client.models.BoardConfig.list({
          filter: { entryId: { eq: version.entryId } },
        }),
      ])
    : [null, null];
  const seats = (configs ? (check(configs)[0]?.seats ?? []) : []).filter(
    (s): s is string => !!s,
  );
  return { ...live, meeting: live.meeting, entry, version, seats };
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
  const msg = check(
    await client.models.DebateMessage.create({
      meetingId: meeting.id,
      versionId: meeting.versionId,
      authorType: "founder",
      kind: "founder",
      content: content.trim().slice(0, 1200),
      mentions: mentionsIn(content, seats),
      replyToId,
    }),
  );
  check(
    await client.models.Meeting.update({
      id: meeting.id,
      founderInterjections: (meeting.founderInterjections ?? 0) + 1,
    }),
  );
  return msg;
}

export async function updateMeeting(
  id: string,
  patch: Partial<Pick<Meeting, "state" | "mode" | "nextTopic">>,
) {
  return check(await client.models.Meeting.update({ id, ...patch }));
}

// Removes meetings and everything the board derived from a version
export async function deleteMeetingData(versionId: string) {
  const [meetings, reviews, votes, reports] = await Promise.all([
    listAll((nextToken) =>
      client.models.Meeting.list({
        filter: { versionId: { eq: versionId } },
        nextToken,
      }),
    ),
    listAll((nextToken) =>
      client.models.SeatReview.list({
        filter: { versionId: { eq: versionId } },
        nextToken,
      }),
    ),
    listAll((nextToken) =>
      client.models.Vote.list({
        filter: { versionId: { eq: versionId } },
        nextToken,
      }),
    ),
    listAll((nextToken) =>
      client.models.BoardReport.list({
        filter: { versionId: { eq: versionId } },
        nextToken,
      }),
    ),
  ]);
  const messages = await listAll((nextToken) =>
    client.models.DebateMessage.list({
      filter: { versionId: { eq: versionId } },
      nextToken,
    }),
  );
  const findings = (
    await Promise.all(
      reports.map((r) =>
        listAll((nextToken) =>
          client.models.Finding.list({
            filter: { reportId: { eq: r.id } },
            nextToken,
          }),
        ),
      ),
    )
  ).flat();
  await Promise.all([
    ...messages.map((m) => client.models.DebateMessage.delete({ id: m.id })),
    ...findings.map((f) => client.models.Finding.delete({ id: f.id })),
    ...reviews.map((r) => client.models.SeatReview.delete({ id: r.id })),
    ...votes.map((v) => client.models.Vote.delete({ id: v.id })),
  ]);
  await Promise.all([
    ...reports.map((r) => client.models.BoardReport.delete({ id: r.id })),
    ...meetings.map((m) => client.models.Meeting.delete({ id: m.id })),
  ]);
}

export const parseRecommendations = (v: unknown) => {
  const out = parseJson<unknown>(v, []);
  return Array.isArray(out) ? (out as Recommendation[]) : [];
};
