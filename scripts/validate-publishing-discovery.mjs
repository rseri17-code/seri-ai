import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import jitiFactory from "jiti";

const root = process.cwd();
const jiti = jitiFactory(fileURLToPath(import.meta.url), {
  interopDefault: true,
  alias: { "@": root }
});

const {
  buildKnowledgeGraph,
  buildMonthlyNewsletterExport,
  buildPublishingIndex,
  buildRssFeed,
  getPublicResearchDomains,
  getPublicationChangelog,
  searchPublishingIndex
} = jiti("../lib/publishing.ts");

const { allArticleRecords } = jiti("../content/site.ts");
const { researchMetadata } = jiti("../content/research-metadata.ts");
const { nonPublicArticleRecords, researchDomains, researchSeries } = jiti("../content/research-lifecycle.ts");
const { buildPublicSourceIndex, getAllWikiNotes, searchPublicContent } = jiti("../lib/content.ts");
const { buildLlmsTxt } = jiti("../lib/llms.ts");
const { localSearch, resolveAskContext } = jiti("../lib/search.ts");
const sitemap = jiti("../app/sitemap.ts").default;
const errors = [];

const canonicalRoutes = [
  "/wiki/operational-intelligence-canonical-doctrine",
  "/wiki/operational-intelligence-reference-architecture",
  "/wiki/operational-intelligence-publication-pack",
  "/wiki/operational-intelligence-evidence-pack",
  "/framework",
  "/investigation-room",
  "/ask",
  "/work"
];

function expect(condition, message) {
  if (!condition) errors.push(message);
}

function extractTags(xml, tag) {
  return [...xml.matchAll(new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`, "g"))].map((match) => match[1]);
}

function validPublicationDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value);
}

// Deploy gate. Whole-file JSON imports are bundled into server output whatever
// the runtime filter does, so unpublished records must not ship in these files.
// Keep drafts in an unimported location such as content/drafts/.
for (const record of nonPublicArticleRecords(allArticleRecords)) {
  errors.push(`content/articles.json: /ideas/${record.slug} is not public (lifecycle, synthetic flag or missing lifecycle on a research record). Move it out of the shipped JSON.`);
}
const registryRecords = JSON.parse(fs.readFileSync(path.join(root, "content", "content-registry.json"), "utf8"));
for (const record of registryRecords.filter((item) => item.status !== "published")) {
  errors.push(`content/content-registry.json: ${record.slug} has status ${record.status}; non-published registry records would be bundled into server output.`);
}
for (const dir of ["app", "lib", "components"]) {
  const walk = (current) => fs.readdirSync(current, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(current, entry.name);
    return entry.isDirectory() ? walk(full) : /\.(ts|tsx|mjs)$/.test(entry.name) ? [full] : [];
  });
  for (const file of walk(path.join(root, dir))) {
    if (fs.readFileSync(file, "utf8").includes("allArticleRecords")) errors.push(`${path.relative(root, file)}: references allArticleRecords; only validators may read unpublished article records`);
  }
}

for (const article of allArticleRecords) {
  const route = `/ideas/${article.slug}`;
  if (article.research !== undefined) {
    const result = researchMetadata.safeParse(article.research);
    if (!result.success) {
      const fields = result.error.issues.map((issue) => issue.path.join(".")).join(", ");
      errors.push(`${route}: invalid structured research metadata (${fields})`);
    }
    expect(article.author !== undefined, `${route}: missing research author`);
    expect(article.versionHistory !== undefined, `${route}: missing declared research revisions`);
  }
  if (article.author !== undefined) {
    expect(typeof article.author === "string" && article.author.trim().length > 0, `${route}: invalid author`);
  }
  if (article.versionHistory === undefined) continue;

  const history = article.versionHistory;
  if (!Array.isArray(history) || history.length === 0) {
    errors.push(`${route}: expected a nonempty revision list`);
    continue;
  }
  expect(history[0]?.date === article.date, `${route}: initial revision must be dated with the publication date`);
  const versions = new Set();
  let previousDate = article.date;
  for (const revision of history) {
    expect(typeof revision?.version === "string" && revision.version.trim().length > 0, `${route}: missing revision version`);
    expect(typeof revision?.note === "string" && revision.note.trim().length > 0, `${route}: missing revision note`);
    expect(validPublicationDate(revision?.date) && revision.date >= previousDate, `${route}: invalid or out-of-order revision date`);
    expect(!versions.has(revision?.version), `${route}: duplicate revision ${revision?.version}`);
    versions.add(revision?.version);
    previousDate = revision?.date;
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

const publicationIndex = buildPublishingIndex();
const assets = publicationIndex.filter((asset) => asset.status === "published");
const publicSources = buildPublicSourceIndex();
const assetUrls = new Set(assets.map((asset) => asset.url));
const sitemapPaths = new Set(sitemap().map((entry) => new URL(entry.url).pathname));
const graph = buildKnowledgeGraph();

expect(assets.length >= 50, `publishing index has ${assets.length} published assets, expected at least 50`);
expect(graph.nodes.length >= assets.length, "knowledge graph does not include all published assets");
expect(graph.relationships.length >= assets.length * 2, `knowledge graph has ${graph.relationships.length} relationships, expected at least ${assets.length * 2}`);

for (const route of canonicalRoutes) {
  expect(assetUrls.has(route), `${route}: missing from publishing index`);
  expect(sitemapPaths.has(route), `${route}: missing from sitemap`);
}

for (const asset of assets) {
  expect(asset.title.length >= 4, `${asset.url}: title is too short`);
  expect(asset.description.length >= 40, `${asset.url}: description is too short`);
  expect(asset.tags.length > 0, `${asset.url}: missing tags`);
  expect(asset.askQuestions.length >= 2, `${asset.url}: missing generated Ask questions`);
  expect(asset.versionHistory.length > 0, `${asset.url}: missing version history`);
  expect(asset.frameworkLayers.length > 0 || asset.assetType === "principle", `${asset.url}: missing framework-layer relationship`);
}

for (const asset of assets.filter((item) => item.id.startsWith("registry:"))) {
  expect(!asset.content.includes(".."), `${asset.url}: registry prose contains duplicate punctuation`);
  expect(!/Framework layers include|Related (principles|patterns|artifacts|products|library assets)/.test(asset.content), `${asset.url}: registry relationships still use label-list output`);
}

const rss = buildRssFeed("https://seri-ai.vercel.app");
const rssItems = extractTags(rss, "item");
const rssLinks = extractTags(rss, "link").filter((link) => link.startsWith("https://seri-ai.vercel.app/"));
const rssGuids = extractTags(rss, "guid");

expect(rss.startsWith("<?xml version=\"1.0\" encoding=\"UTF-8\" ?>"), "RSS feed missing XML declaration");
expect(rss.includes("<rss version=\"2.0\">"), "RSS feed missing rss version");
expect(rssItems.length === Math.min(50, assets.length), `RSS contains ${rssItems.length} items, expected ${Math.min(50, assets.length)}`);
expect(rssLinks.length >= rssItems.length, "RSS feed missing item links");
expect(new Set(rssGuids).size === rssGuids.length, "RSS feed contains duplicate guid values");
expect(rss.includes("Operational Intelligence field notes, patterns, artifacts, and product updates."), "RSS feed missing channel description");

for (const route of canonicalRoutes.slice(0, 4)) {
  expect(rss.includes(`https://seri-ai.vercel.app${route}`), `RSS feed missing canonical route ${route}`);
}

const changelog = getPublicationChangelog();
expect(changelog.length >= assets.length, "publication changelog is smaller than published asset count");
for (const route of canonicalRoutes.slice(0, 4)) {
  const asset = assets.find((item) => item.url === route);
  expect(asset && changelog.some((entry) => entry.version === `pub-${asset.updatedAt}-${asset.slug}`), `${route}: missing publication changelog entry`);
}

const monthly = buildMonthlyNewsletterExport("2026-07");
expect(monthly.includes("# This Month on seri.ai - 2026-07"), "monthly newsletter export missing title");
expect(monthly.includes("## New Publications"), "monthly newsletter export missing publications section");
expect(monthly.includes("## Framework Coverage"), "monthly newsletter export missing framework coverage section");
expect(monthly.includes("## Ask Ravikanth Questions"), "monthly newsletter export missing Ask questions section");
for (const route of canonicalRoutes.slice(0, 4)) {
  const asset = assets.find((item) => item.url === route);
  const month = asset?.updatedAt?.slice(0, 7) || "2026-07";
  const issue = month === "2026-07" ? monthly : buildMonthlyNewsletterExport(month);
  expect(issue.includes(route), `monthly newsletter export for ${month} missing ${route}`);
}

const publishedArticleUrl = "/ideas/causal-graphs-earned-through-investigation";
const publishedArticleQuery = "A Causal Graph Earned Through Investigation";
const publishedArticle = assets.find((asset) => asset.url === publishedArticleUrl);
const publishingHits = searchPublishingIndex({ query: publishedArticleQuery }).slice(0, 5);
const publicSearchHits = searchPublicContent(publishedArticleQuery).slice(0, 5);
const askHits = localSearch(publishedArticleQuery);
const askContext = resolveAskContext(publishedArticleQuery, askHits.map((hit) => hit.source));

expect(publishedArticle && graph.nodes.some((node) => node.id === publishedArticle.id), "Published causal-graph article is missing from the knowledge graph");
expect(sitemapPaths.has(publishedArticleUrl), "Published causal-graph article is missing from the sitemap");
expect(publishingHits.some((asset) => asset.url === publishedArticleUrl), "Published causal-graph article is missing from publishing search");
expect(publicSearchHits.some((asset) => asset.url === publishedArticleUrl), "Published causal-graph article is missing from public search");
expect(askContext.some((source) => source.url === publishedArticleUrl), "Published causal-graph article is missing from local Ask context");

const { series, reservations } = JSON.parse(fs.readFileSync(path.join(root, "docs", "research-series-reservations.json"), "utf8"));
const reserved = reservations.filter((entry) => entry.status === "reserved");
const researchIds = new Set(reserved.map((entry) => entry.id));
const seriesNumbers = new Set(reserved.map((entry) => `${series.id}:${entry.number}`));
expect(researchIds.size === reserved.length && seriesNumbers.size === reserved.length, "Research reservations contain duplicate identifiers or series numbers");

for (const asset of assets.filter((item) => item.research)) {
  const record = asset.research;
  const seriesNumber = `${record.series.id}:${record.series.number}`;
  const source = publicSources.find((item) => item.url === asset.url && item.type === "article");
  expect(!researchIds.has(record.id), `${asset.url}: duplicate or reserved research identifier ${record.id}`);
  expect(!seriesNumbers.has(seriesNumber), `${asset.url}: duplicate or reserved series number ${seriesNumber}`);
  researchIds.add(record.id);
  seriesNumbers.add(seriesNumber);
  const registeredSeries = researchSeries[record.series.id];
  expect(!registeredSeries || registeredSeries.title === record.series.title, `${asset.url}: series title differs from the registered series ${record.series.id}`);
  expect(record.lifecycle === "published" && record.synthetic !== true, `${asset.url}: public research record without lifecycle published`);
  expect(source?.author === asset.author, `${asset.url}: research author differs between publishing and retrieval`);
  expect(source?.tags.includes(record.id), `${asset.url}: research identifier is missing from retrieval tags`);
  expect(source?.content.includes(record.series.title), `${asset.url}: research series is missing from public grounding content`);
  for (const figure of record.figures) {
    const file = path.join(root, "public", figure.src);
    expect(fs.statSync(file, { throwIfNoEntry: false })?.isFile(), `${asset.url}: missing vector figure ${figure.src}`);
  }

  for (const url of record.related) {
    const target = assets.find((item) => item.url === url && item.id !== asset.id);
    expect(target && graph.relationships.some((edge) => edge.from === asset.id && edge.to === target.id), `${asset.url}: related research ${url} has no published graph edge`);
  }
}

const machineDiscovery = [rss, buildLlmsTxt(), JSON.stringify([...sitemapPaths]), JSON.stringify(changelog)];
for (const reservation of reserved) {
  const title = reservation.title.toLowerCase();
  const slug = title.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const identifiers = [reservation.id.toLowerCase(), title, slug];
  const includesReservation = (text) => identifiers.some((value) => text.toLowerCase().includes(value));
  const query = `Explain ${reservation.title}`;
  const reservedAskHits = localSearch(query).map((hit) => hit.source);
  const publicProjections = {
    "publication index": publicationIndex,
    "knowledge graph": graph,
    "public source index and ingestion input": publicSources,
    "publishing search": searchPublishingIndex({ query: reservation.title }),
    "public search": searchPublicContent(reservation.title),
    "local Ask context": resolveAskContext(query, reservedAskHits)
  };

  for (const [name, projection] of Object.entries(publicProjections)) {
    expect(!includesReservation(JSON.stringify(projection)), `${reservation.id}: reservation leaked into ${name}`);
  }
  expect(machineDiscovery.every((output) => !includesReservation(output)), `${reservation.id}: reservation leaked into machine discovery`);
}

// Non-published wiki notes must not appear in any public projection.
const withheldWiki = getAllWikiNotes().filter((note) => note.status !== "published");
for (const note of withheldWiki) {
  const hits = localSearch(note.title).map((hit) => hit.source);
  const projections = {
    "publication index": publicationIndex,
    "knowledge graph": graph,
    "public source index": publicSources,
    "publishing search": searchPublishingIndex({ query: note.title }),
    "public search": searchPublicContent(note.title),
    "local Ask context": resolveAskContext(`Explain ${note.title}`, hits),
    "machine discovery": machineDiscovery
  };
  for (const [name, projection] of Object.entries(projections)) {
    const text = JSON.stringify(projection).toLowerCase();
    expect(!text.includes(note.slug.toLowerCase()) && !text.includes(note.title.toLowerCase()), `wiki ${note.slug} (${note.status}) leaked into ${name}`);
  }
}

// Empty research domains stay unreachable until a published article references them.
const referencedDomains = new Set(assets.map((asset) => asset.research?.domain).filter(Boolean));
const publicDomainIds = getPublicResearchDomains().map((domain) => domain.id);
for (const domain of researchDomains) {
  expect(publicDomainIds.includes(domain.id) === (domain.established || referencedDomains.has(domain.id)), `research domain ${domain.id}: public visibility does not match established or referenced state`);
}
if (!referencedDomains.has("applied-intelligence")) {
  const projected = JSON.stringify([publicationIndex, graph, publicSources, machineDiscovery]).toLowerCase();
  expect(!projected.includes("applied intelligence") && !projected.includes("applied-intelligence"), "empty domain Applied Intelligence appears on a public surface");
}

const publishingSearchCases = [
  ["doctrine", "/wiki/operational-intelligence-canonical-doctrine"],
  ["reference architecture conformance", "/wiki/operational-intelligence-reference-architecture"],
  ["publication pack diagrams pdf", "/wiki/operational-intelligence-publication-pack"],
  ["evidence pack falsification criteria", "/wiki/operational-intelligence-evidence-pack"],
  ["publication spine reading order", "/library"]
];

for (const [query, expectedUrl] of publishingSearchCases) {
  const topUrls = searchPublishingIndex({ query }).slice(0, 5).map((asset) => asset.url);
  expect(topUrls.includes(expectedUrl), `publishing search for "${query}" did not include ${expectedUrl} in top 5; got ${topUrls.join(", ")}`);
}

const libraryPage = fs.readFileSync(path.join(root, "app", "library", "page.tsx"), "utf8");
for (const required of [
  "const referenceShelf",
  "const canonicalReadingPath",
  "publicationSpine",
  "Publication spine",
  "How the body of work is meant to be inspected.",
  "Editorial contract",
  "Publishing rule",
  "Reviewer question",
  "Proof standard",
  "publicationSpine.stages.map",
  "const corpusStats",
  "Canonical reading path",
  "Read the work in the order a serious reviewer should inspect it.",
  "Define the doctrine",
  "Inspect the architecture",
  "Run the artifact",
  "Challenge the evidence",
  "Read the point of view",
  "EmailCapture",
  "/rss.xml",
  "Follow the publication feed.",
  "Reference shelf",
  "The canonical assets before the essays",
  "/wiki/operational-intelligence-canonical-doctrine",
  "/wiki/operational-intelligence-reference-architecture",
  "/wiki/operational-intelligence-evidence-pack",
  "/wiki/operational-intelligence-publication-pack",
  "/publication-pack/operational-intelligence-diagrams.md",
  "/downloads/operational-intelligence-publication-pack.pdf"
]) {
  expect(libraryPage.includes(required), `/library missing publication corpus contract: ${required}`);
}

const emailCapture = fs.readFileSync(path.join(root, "components", "email-capture.tsx"), "utf8");
expect(libraryPage.includes("AppLink"), "/library must use AppLink so publication-pack and download files are not client-routed 404s");
expect(!/email provider is connected/i.test(emailCapture), "Newsletter copy must not expose unfinished email-provider implementation");
expect(!/Unsubscribe support can be added/i.test(emailCapture), "Newsletter copy must not expose unfinished unsubscribe TODO");
expect(/waitlist/i.test(emailCapture), "Newsletter capture must use honest waitlist language");

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Validated publishing discovery across ${assets.length} assets, ${rssItems.length} RSS items, changelog, newsletter, search, knowledge graph, local Ask grounding, and research-reservation isolation.`);
