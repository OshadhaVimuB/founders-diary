export type Line = { id: string; text: string };
export type Section = { id: string; heading: string; lines: Line[] };

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

// Short, unpunctuated line set apart from longer text reads as a heading
function isHeading(
  line: string,
  blankBefore: boolean,
  next: string | undefined,
) {
  if (/^#{1,6}\s/.test(line)) return true;
  if (line.length > 70 || line.length < 3) return false;
  if (/[.,;:!?)]$/.test(line) || /^[-*•\d]/.test(line)) return false;
  const words = line.split(" ");
  if (words.length > 8) return false;
  const shouty = line === line.toUpperCase() && /[A-Z]/.test(line);
  const titled =
    words.filter((w) => /^[A-Z0-9]/.test(w)).length / words.length >= 0.6;
  const setApart = blankBefore && !!next && next.length > line.length * 1.5;
  return shouty || titled || setApart;
}

// Splits text into sections and numbered lines so findings can cite them
export function toSections(text: string): Section[] {
  const raw = text.split(/\r?\n/).map(clean);
  const sections: Section[] = [];
  let current: Section = { id: "s1", heading: "Opening", lines: [] };

  raw.forEach((line, i) => {
    if (!line) return;
    const blankBefore = i === 0 || raw[i - 1] === "";
    const next = raw.slice(i + 1).find(Boolean);
    if (isHeading(line, blankBefore, next)) {
      if (current.lines.length) sections.push(current);
      current = {
        id: `s${sections.length + 1}`,
        heading: line.replace(/^#+\s*/, ""),
        lines: [],
      };
      return;
    }
    current.lines.push({
      id: `${current.id}.l${current.lines.length + 1}`,
      text: line,
    });
  });
  if (current.lines.length || !sections.length) sections.push(current);
  return sections;
}
