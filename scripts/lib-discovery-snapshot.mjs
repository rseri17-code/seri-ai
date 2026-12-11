// Shared snapshot builder for the golden-id generator and test. Read-only: it
// imports the real projections and records what they emit.
import path from "node:path";
import { fileURLToPath } from "node:url";
import jitiFactory from "jiti";

export const SITE = "https://seri-ai.vercel.app";

export function loadProjections(root = process.cwd()) {
  const jiti = jitiFactory(fileURLToPath(import.meta.url), { interopDefault: true, alias: { "@": root } });
  return {
    publishing: jiti(path.join(root, "lib/publishing.ts")),
    content: jiti(path.join(root, "lib/content.ts")),
    llms: jiti(path.join(root, "lib/llms.ts")),
    sitemap: jiti(path.join(root, "app/sitemap.ts")).default
  };
}

function tags(xml, tag) {
  return [...xml.matchAll(new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`, "g"))].map((m) => m[1]);
}

export function buildSnapshot(root = process.cwd()) {
  const { publishing, content, llms, sitemap } = loadProjections(root);
  const index = publishing.buildPublishingIndex();
  const graph = publishing.buildKnowledgeGraph();
  const sources = content.buildPublicSourceIndex();
  const rss = publishing.buildRssFeed(SITE);
  const llmsText = llms.buildLlmsTxt(SITE);
  const items = tags(rss, "item").map((item) => ({ guid: tags(item, "guid")[0], link: tags(item, "link")[0], title: tags(item, "title")[0] }));
  const llmsEntries = [...llmsText.matchAll(/^- \[([^\]]+)\]\((https?:[^)]+)\)/gm)].map((m) => ({ title: m[1], url: m[2] }));
  const byKey = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  return {
    site: SITE,
    publishingIndex: index.map((a) => ({ id: a.id, url: a.url, assetType: a.assetType, status: a.status })).sort((a, b) => byKey(a.id, b.id)),
    graphNodeIds: graph.nodes.map((n) => n.id).sort(),
    publicSources: sources.map((s) => ({ id: s.id, url: s.url })).sort((a, b) => byKey(`${a.id}|${a.url}`, `${b.id}|${b.url}`)),
    sitemapUrls: sitemap().map((e) => e.url).sort(),
    rss: { cap: 50, items },
    llmsTxt: { cap: 30, entries: llmsEntries }
  };
}
