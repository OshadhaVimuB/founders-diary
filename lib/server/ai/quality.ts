import { verifyEvidence } from "./evidence";
import type { Review } from "./prompts";

const STOP = new Set(
  "the and for with that this from your have will they their them into about would could should which there what when where while been being more most than then also just only very much such each other some over under after before because these those our you are was were not but can its it's has had any all".split(
    " ",
  ),
);

// Content words of a text, for overlap checks
export const wordSet = (text: string) =>
  new Set(
    text
      .toLowerCase()
      .replace(/\[[^\]]*\]/g, " ")
      .split(/[^a-z0-9£$€%]+/)
      .filter((w) => w.length > 3 && !STOP.has(w)),
  );

// Jaccard overlap of two texts, 0 to 1
export function similarity(a: string, b: string) {
  const A = wordSet(a);
  const B = wordSet(b);
  if (!A.size || !B.size) return 0;
  let both = 0;
  for (const w of A) if (B.has(w)) both += 1;
  return both / (A.size + B.size - both);
}

const GENERIC = [
  /\bstrong team\b/i,
  /\b(large|huge|big|growing) (and growing )?market\b/i,
  /\bgo[- ]to[- ]market strategy\b/i,
  /\bfirst[- ]mover\b/i,
  /\b(highly )?scalable\b/i,
  /\bclear value proposition\b/i,
  /\bcompetitive (landscape|market)\b/i,
  /\bexecution risk\b/i,
  /\bneeds? (more|further) (validation|research)\b/i,
  /\binnovative (idea|approach|solution)\b/i,
];

const hasDetail = (s: string) => /\d|£|\$|€|%/.test(s);

type Point = { text: string; evidence?: string; quote?: string };

// Code checks on a seat review; returns problems to fix, empty when fine
export function reviewProblems(
  r: Review,
  o: { lines: Map<string, string>; proposalText: string; answered: string[] },
) {
  const out: string[] = [];
  const points: Point[] = [
    ...r.strengths,
    ...r.weaknesses,
    ...r.opportunities,
    ...r.threats,
    ...r.issues,
    ...r.risks.map((x) => ({ ...x, text: x.title })),
  ];
  let cited = 0;
  for (const p of points) {
    const ok = verifyEvidence(o.lines, p.evidence, p.quote)?.verified;
    if (ok) cited += 1;
    if (!ok && !hasDetail(p.text) && GENERIC.some((g) => g.test(p.text)))
      out.push(
        `"${p.text.slice(0, 80)}" is generic: tie it to a line, number or name from the proposal`,
      );
  }
  if (o.lines.size && points.length >= 4 && cited / points.length < 0.5)
    out.push(
      "Most points cite nothing: give a line id and an exact quote for each point the proposal supports",
    );
  for (let i = 0; i < points.length; i++)
    for (let j = i + 1; j < points.length; j++)
      if (similarity(points[i].text, points[j].text) > 0.6) {
        out.push(
          `"${points[j].text.slice(0, 80)}" repeats another point: replace it with a different one`,
        );
        break;
      }
  const words = wordSet(o.proposalText);
  const opening = [...wordSet(r.opening)];
  if (r.opening && !hasDetail(r.opening) && !opening.some((w) => words.has(w)))
    out.push(
      "The opening is vague: name the specific thing in this proposal that drives your view",
    );
  for (const q of r.questions)
    if (o.answered.some((a) => similarity(a, q.text) > 0.45))
      out.push(
        `The question "${q.text.slice(0, 80)}" was already answered by the founder: ask something new`,
      );
  if (!r.questions.length)
    out.push("Add at least one question only the founder can answer");
  return out.slice(0, 6);
}

// A debate turn that mostly repeats an earlier line
export function repeatedLine(message: string, transcript: string[]) {
  return transcript.find(
    (l) => similarity(message, l.replace(/^[^:]{1,40}:\s*/, "")) > 0.55,
  );
}

// Checks the chair verdict is concrete enough to act on
export function chairProblems(c: {
  experiment: string;
  riskiestAssumption: string;
  recommendations: { text: string }[];
}) {
  const out: string[] = [];
  if (!/\d/.test(c.experiment))
    out.push("experiment needs a number as its pass mark");
  if (!/\b(day|days|week|weeks|fortnight|month)\b/i.test(c.experiment))
    out.push("experiment needs a timeframe, within two weeks");
  if (c.riskiestAssumption.split(/\s+/).length < 6)
    out.push("riskiestAssumption must state the belief in a full sentence");
  if (c.recommendations.length < 3) out.push("give 3 to 5 recommendations");
  const vague = c.recommendations.filter((r) => r.text.split(/\s+/).length < 6);
  if (vague.length)
    out.push(
      `make these recommendations concrete actions: ${vague.map((r) => r.text).join("; ")}`,
    );
  return out;
}
