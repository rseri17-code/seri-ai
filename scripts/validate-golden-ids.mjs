// Fails if any id, canonical URL, sitemap URL, RSS item or llms.txt entry
// frozen in docs/seri-ai-2-phase2/golden-ids.json disappears or changes.
// Additions are allowed. RSS (50) and llms.txt (30) are capped, so a golden
// item may leave a capped list only when at least as many new items displaced it.
import fs from "node:fs";
import path from "node:path";
import { SITE, buildSnapshot, loadProjections } from "./lib-discovery-snapshot.mjs";

const root = process.cwd();
const golden = JSON.parse(fs.readFileSync(path.join(root, "docs", "seri-ai-2-phase2", "golden-ids.json"), "utf8"));
const now = buildSnapshot(root);
const errors = [];

function missingFrom(label, goldenItems, currentItems, key) {
  const current = new Set(currentItems.map(key));
  const missing = goldenItems.filter((item) => !current.has(key(item)));
  for (const item of missing) errors.push(`${label}: golden entry missing or changed: ${key(item)}`);
  return missing;
}

const nowById = new Map(now.publishingIndex.map((asset) => [asset.id, asset]));
for (const asset of golden.publishingIndex) {
  const current = nowById.get(asset.id);
  if (!current) errors.push(`publishing index: id disappeared: ${asset.id}`);
  else {
    if (current.url !== asset.url) errors.push(`publishing index: canonical URL changed for ${asset.id}: ${asset.url} -> ${current.url}`);
    if (current.assetType !== asset.assetType) errors.push(`publishing index: assetType changed for ${asset.id}`);
    if (current.status !== asset.status) errors.push(`publishing index: status changed for ${asset.id}: ${asset.status} -> ${current.status}`);
  }
}
missingFrom("knowledge graph", golden.graphNodeIds, now.graphNodeIds, (id) => id);
missingFrom("public source index", golden.publicSources, now.publicSources, (s) => `${s.id}|${s.url}`);
missingFrom("sitemap", golden.sitemapUrls, now.sitemapUrls, (url) => url);

function capped(label, goldenItems, currentItems, key, cap) {
  const currentKeys = new Set(currentItems.map(key));
  const goldenKeys = new Set(goldenItems.map(key));
  const missing = goldenItems.filter((item) => !currentKeys.has(key(item)));
  const added = currentItems.filter((item) => !goldenKeys.has(key(item)));
  if (!missing.length) return;
  if (currentItems.length < cap) {
    for (const item of missing) errors.push(`${label}: golden entry disappeared from an uncapped list: ${key(item)}`);
  } else if (added.length < missing.length) {
    for (const item of missing) errors.push(`${label}: golden entry dropped without a displacing addition: ${key(item)}`);
  }
}
capped("RSS", golden.rss.items, now.rss.items, (item) => item.guid, golden.rss.cap);
for (const item of golden.rss.items) {
  const current = now.rss.items.find((entry) => entry.guid === item.guid);
  if (current && (current.link !== item.link || current.title !== item.title)) errors.push(`RSS: link or title changed for ${item.guid}`);
}

const llmsText = loadProjections(root).llms.buildLlmsTxt(SITE);
const indexedSection = llmsText.split("## Indexed Public Assets")[1]?.split("## Machine Notes")[0] ?? "";
const indexedUrls = new Set([...indexedSection.matchAll(/^- \[[^\]]+\]\((https?:[^)]+)\)/gm)].map((m) => m[1]));
const nowLlms = new Set(now.llmsTxt.entries.map((e) => e.url));
const llmsMissing = golden.llmsTxt.entries.filter((e) => !nowLlms.has(e.url));
const llmsAdded = [...indexedUrls].filter((url) => !golden.llmsTxt.entries.some((e) => e.url === url));
if (llmsMissing.length && !(indexedUrls.size >= golden.llmsTxt.cap && llmsAdded.length >= llmsMissing.length)) {
  for (const e of llmsMissing) errors.push(`llms.txt: golden entry disappeared: ${e.url}`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`Golden ids hold: ${golden.publishingIndex.length} index ids, ${golden.graphNodeIds.length} graph nodes, ${golden.publicSources.length} source ids, ${golden.sitemapUrls.length} sitemap URLs, ${golden.rss.items.length} RSS items, ${golden.llmsTxt.entries.length} llms.txt entries preserved (baseline ${golden.baselineCommit.slice(0, 7)}).`);
