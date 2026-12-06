// Canned instant demo replies; replaced by a real Bedrock call in Phase 6
import { seats, type SeatId } from "@/lib/seats";
import type { ThreadItem } from "./types";

function hash(text: string) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
  return Math.abs(h);
}

const has = (text: string, pattern: RegExp) => pattern.test(text);

function lineFor(seat: SeatId, pitch: string): string {
  const t = pitch.toLowerCase();
  switch (seat) {
    case "ceo":
      return has(t, / and | also |plus|platform/)
        ? "I count more than one business in that paragraph. Which one would you keep if you could only keep one?"
        : "Focused, which I like. What has to be true for this to be big, not just nice?";
    case "cfo":
      return has(t, /£|\$|€|price|month|subscription|fee|per /)
        ? "You've named a price. What does it cost you to serve one customer, and when do you break even?"
        : "I don't see a price yet. Who pays, how much, and how often?";
    case "cto":
      return has(t, /\bai\b|app|platform|model|automat/)
        ? "Buildable. The hard part is the edge cases, not the demo. What does version one leave out?"
        : "What's the smallest thing you could build in four weeks to prove someone wants this?";
    case "cmo":
      return "Who exactly is this for? Name one person and where they hang out.";
    case "legal":
      return has(t, /data|health|kid|child|money|pay|personal/)
        ? "You'll be holding sensitive data. Where's the privacy plan?"
        : "Nothing alarming yet. Tell me what you store about users.";
    case "customer":
      return has(t, /\bai\b|app|platform/)
        ? "Sounds clever. What would I stop doing once I have it?"
        : "Tell me the moment in my week when I'd reach for this.";
    case "investor":
      return "What stops a bigger company copying this in a quarter?";
  }
}

const mentionPattern = /@(CEO|CTO|CFO|CMO|Legal|Customer|Investor)/i;

export function cannedReplies(pitch: string, time: string): ThreadItem[] {
  const mentioned = pitch.match(mentionPattern)?.[1]?.toLowerCase();
  const mentionedSeat = seats.find((s) => s.name.toLowerCase() === mentioned);

  const order: SeatId[] = ["ceo", "cfo", "customer"];
  if (mentionedSeat && !order.includes(mentionedSeat.id)) {
    order[0] = mentionedSeat.id;
  } else if (mentionedSeat) {
    order.splice(order.indexOf(mentionedSeat.id), 1);
    order.unshift(mentionedSeat.id);
  }

  const seed = hash(pitch);
  const score = 41 + (seed % 31);
  const stamp = Date.now();

  const replies: ThreadItem[] = order.map((seat, i) => ({
    kind: "message",
    id: `demo-${stamp}-${seat}`,
    author: seat,
    time,
    text: lineFor(seat, pitch),
    score: i === 1 ? { label: "Teaser score", to: score } : undefined,
  }));

  return replies;
}
