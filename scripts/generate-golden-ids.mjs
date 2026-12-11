// Writes docs/seri-ai-2-phase2/golden-ids.json from the current checkout.
// Run it only against a baseline you intend to freeze. Additions are allowed
// later; the validator fails on removals or changes.
import fs from "node:fs";
import path from "node:path";
import { buildSnapshot } from "./lib-discovery-snapshot.mjs";

const out = process.argv[2] ?? path.join(process.cwd(), "docs", "seri-ai-2-phase2", "golden-ids.json");
const baseline = process.env.GOLDEN_BASELINE_SHA ?? "unrecorded";
const snapshot = { baselineCommit: baseline, ...buildSnapshot() };
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, `${JSON.stringify(snapshot, null, 2)}\n`);
console.log(`golden snapshot: ${snapshot.publishingIndex.length} index ids, ${snapshot.sitemapUrls.length} sitemap urls, ${snapshot.rss.items.length} rss items, ${snapshot.llmsTxt.entries.length} llms entries -> ${out}`);
