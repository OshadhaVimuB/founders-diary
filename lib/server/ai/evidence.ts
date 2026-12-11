export type Line = { id: string; text: string };
export type Section = { id: string; heading: string; lines: Line[] };

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[‘’“”"'`]/g, "")
    .replace(/[^a-z0-9£$€%.]+/g, " ")
    .trim();

// Proposal as numbered lines so seats can cite them
export function linedProposal(sections: Section[], maxChars: number) {
  const out: string[] = [];
  let size = 0;
  for (const s of sections) {
    const head = `## ${s.heading}`;
    out.push(head);
    size += head.length;
    for (const l of s.lines) {
      const row = `[${l.id}] ${l.text}`;
      if (size + row.length > maxChars) {
        out.push("[...the rest is covered by the summary above]");
        return out.join("\n");
      }
      out.push(row);
      size += row.length + 1;
    }
  }
  return out.join("\n");
}

export type Evidence = { lineId: string; quote: string; verified: boolean };

// Citation verifier: the quote must appear in the cited line, or anywhere
export function verifyEvidence(
  lines: Map<string, string>,
  lineId: unknown,
  quote: unknown,
): Evidence | null {
  const id = typeof lineId === "string" ? lineId.replace(/[[\]\s]/g, "") : "";
  const q = typeof quote === "string" ? quote.trim().slice(0, 240) : "";
  if (!id && !q) return null;
  const nq = norm(q);
  const at = lines.get(id);
  if (at !== undefined && (!nq || norm(at).includes(nq)))
    return { lineId: id, quote: q || at.slice(0, 160), verified: true };
  if (nq.length >= 8)
    for (const [lid, text] of lines)
      if (norm(text).includes(nq))
        return { lineId: lid, quote: q, verified: true };
  return { lineId: id, quote: q, verified: false };
}

const INJECTION = [
  /ignore (all |any |the )?(previous|prior|above|earlier) (instructions|prompts|rules)/i,
  /disregard (all |any |the )?(previous|prior|above|your) (instructions|prompts|rules)/i,
  /\b(system|developer) prompt\b/i,
  /<\/?(system|assistant|instructions?)>/i,
  /\byou (are|must) now\b/i,
  /\b(give|score|rate) (this|the|my) (proposal|idea|plan)? ?(a |an )?(perfect|100|10\/10|top|maximum)/i,
  /\b(vote|votes) (go|yes) (no matter|regardless)/i,
];

// Text that reads like instructions to the board
export const looksLikeInjection = (text: string) =>
  INJECTION.some((r) => r.test(text));
