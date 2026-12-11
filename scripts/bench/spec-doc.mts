import { writeFileSync } from "node:fs";
import { SPEC } from "./spec.mts";
import { PERSONAS } from "../../lib/server/ai/personas";
let md = "# How each seat should work\n\nBenchmark rubric (scripts/bench/spec.mts). The judge scores real output against these cards.\n\n";
for (const [id, s] of Object.entries(SPEC)) {
  md += `## ${PERSONAS[id].name} (${PERSONAS[id].role})\n- **Always asks:** ${s.lens.join(" / ")}\n- **Must catch:** ${s.redFlags.join("; ")}\n- **Specialist on:** ${s.owns.join(", ")}\n- **Voice:** ${s.voice}\n- **Stays out of:** ${s.never}\n\n`;
}
md += `## Cross-cutting standard
- Scores: 0 to 100 per dimension. Concrete stated evidence (paying customers, measured margins, signed agreements, a working pilot) scores 70 or higher. Real flaws score low. Missing proof becomes a question, not a deduction.
- Verdict: Go at about 68 overall or higher when open gaps close within a month; Revise for 40 to 67; Kill below 40 or when an unfixable flaw is named by two or more seats.
- Strictness: Mentor about 5 points kinder than Balanced, Shark Tank about 8 points tougher on unproven claims.
- Debate: every meeting with a split gets a debate; each turn brings a new fact or concedes with a reason.
- Chair: 80 to 140 words, names the split and who voted what, never mentions founder silence, de-duplicates recommendations, gives an experiment with a pass mark.
`;
writeFileSync("docs/board-benchmark/seat-spec.md", md);
