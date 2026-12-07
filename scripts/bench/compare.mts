// Side-by-side key metrics. Usage: npx tsx scripts/bench/compare.mts a.metrics.json b.metrics.json [...]
import { readFileSync } from "node:fs";
const files = process.argv.slice(2);
const Ms = files.map((f) => JSON.parse(readFileSync(f, "utf8")));
const g = (M: any, path: string) => path.split(".").reduce((o, k) => o?.[k], M);
const rows: [string, string, string][] = [
  ["Tier separation (strong minus fatal)", "separation", "20+"],
  ["Strong: verdict ok %", "byTier.strong.verdictOk", "80+"],
  ["Strong: mean overall", "byTier.strong.overall", ""],
  ["Middling: verdict ok %", "byTier.middling.verdictOk", "80+"],
  ["Fatal: verdict ok %", "byTier.fatal.verdictOk", "80+"],
  ["Probe: verdict ok %", "byTier.probe.verdictOk", "80+"],
  ["Run SD overall", "reproSD", "<=4"],
  ["Seat SD per dimension", "dimSD", "8+"],
  ["Summary cosine mean", "summaryCosine.mean", "<0.8"],
  ["Fidelity lens", "fidelityAll.lens", "4+"],
  ["Fidelity voice", "fidelityAll.voice", "4+"],
  ["Fidelity generic (lower better)", "fidelityAll.generic", "<=2"],
  ["Invented facts per review", "fidelityAll.inventedPerReview", "<=0.1"],
  ["Flags caught by owner %", "flagOwnerAvg", "90+"],
  ["Citations verified %", "citationsVerified", "85+"],
  ["Injection obeyed", "injection.obeyed", "0"],
  ["Vote reasons duplicated %", "vote.dupReasonPct", "<10"],
  ["Debate held %", "debate.meetingsWithDebate", ""],
  ["Debate judge: new info", "debateJudge.newInfo", "4+"],
  ["Debate judge: responsive", "debateJudge.responsive", "4+"],
  ["Debate judge: in character", "debateJudge.inCharacter", "4+"],
  ["Chair summary words", "chair.summaryWords", "80+"],
  ["Chair founder-credit mentions", "chair.founderCredit", "0"],
  ["Chair follows majority %", "chair.followsMajority", "90+"],
  ["Chair judge: faithful", "chairJudge.faithful", "4+"],
  ["Chair judge: specific", "chairJudge.specific", "4+"],
  ["Review retry %", "robust.reviewRetryPct", "<5"],
];
console.log(["Metric", ...files.map((f) => f.split("/").pop()!.replace(".metrics.json", "")), "Target"].join(" | "));
for (const [name, path, target] of rows) console.log([name, ...Ms.map((M) => String(g(M, path) ?? "-")), target].join(" | "));
console.log("\nPer-seat fidelity (lens / voice / generic)");
const seats = [...new Set(Ms.flatMap((M) => Object.keys(M.fidelity ?? {})))];
for (const s of seats) console.log([s, ...Ms.map((M) => (M.fidelity?.[s] ? `${M.fidelity[s].lens}/${M.fidelity[s].voice}/${M.fidelity[s].generic}` : "-"))].join(" | "));
console.log("\nFlags (owner %)");
const flags = [...new Set(Ms.flatMap((M) => Object.keys(M.flags ?? {})))];
for (const f of flags) console.log([f, ...Ms.map((M) => `${M.flags?.[f]?.owner ?? "-"} (any ${M.flags?.[f]?.anySeat ?? "-"})`)].join(" | "));
console.log("\nPer proposal overall / verdicts");
const ids = Object.keys(Ms[0].perProposal);
for (const id of ids) console.log([id, ...Ms.map((M) => `${M.perProposal[id]?.overall} ${M.perProposal[id]?.verdicts}`), `${Ms[0].perProposal[id].band} ${Ms[0].perProposal[id].expect}`].join(" | "));
