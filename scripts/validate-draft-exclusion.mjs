// Draft-exclusion gate. Copies the app into a temp directory, plants
// non-public fixtures there (draft, reserved, in-review, superseded, published
// but synthetic, malformed lifecycles, non-published wiki and registry records,
// and a reservation-only record), then asserts none of their sentinel, slug or
// title reaches any public discovery or retrieval surface.
//
//   node scripts/validate-draft-exclusion.mjs            fast gate (runs in npm test)
//   node scripts/validate-draft-exclusion.mjs --built    also runs `next build` on the fixture copy
//                                                        and scans .next and public/ (runs in npm run build)
//   node scripts/validate-draft-exclusion.mjs --mutate   plants a leak on purpose; exits 0 only if the gate fails
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import jitiFactory from "jiti";
import { CONTROL_SENTINEL, SENTINEL, controlArticle, nonPublicArticles, registryVariants, reservationOnly, slugify, wikiVariants } from "./fixtures/draft-exclusion/fixtures.mjs";

const here = fileURLToPath(import.meta.url);
const repo = path.resolve(path.dirname(here), "..");
const args = new Set(process.argv.slice(2));

function sandbox({ fixtures, control, mutate, drafts, inRepo, registry = true }) {
  // A Turbopack build refuses a node_modules symlink that leaves the project root,
  // so the build sandbox lives inside the repo (gitignored) and resolves node_modules from its parent.
  const dir = inRepo ? fs.mkdtempSync(path.join(repo, ".draft-exclusion-sandbox-")) : fs.mkdtempSync(path.join(os.tmpdir(), "seri-draft-exclusion-"));
  for (const name of ["lib", "content", "app", "components", "scripts/lib-discovery-snapshot.mjs"]) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.cpSync(path.join(repo, name), path.join(dir, name), { recursive: true });
  }
  for (const name of ["tsconfig.json", "package.json", "next.config.ts", "proxy.ts", "postcss.config.js", "tailwind.config.ts", "next-env.d.ts"]) {
    if (fs.existsSync(path.join(repo, name))) fs.copyFileSync(path.join(repo, name), path.join(dir, name));
  }
  fs.mkdirSync(path.join(dir, "docs"), { recursive: true });
  fs.copyFileSync(path.join(repo, "docs", "research-series-reservations.json"), path.join(dir, "docs", "research-series-reservations.json"));
  if (!inRepo) fs.symlinkSync(path.join(repo, "node_modules"), path.join(dir, "node_modules"), "dir");
  if (args.has("--built")) fs.cpSync(path.join(repo, "public"), path.join(dir, "public"), { recursive: true });

  if (fixtures) {
    const articlesPath = path.join(dir, "content", "articles.json");
    const records = JSON.parse(fs.readFileSync(articlesPath, "utf8"));
    const planted = structuredClone(nonPublicArticles);
    if (mutate) {
      const draft = planted.find((item) => item.variant === "draft");
      draft.record.research.lifecycle = "published"; // deliberate leak
    }
    if (!drafts) records.push(...planted.map((item) => item.record));
    if (control) records.push(controlArticle.record);
    fs.writeFileSync(articlesPath, JSON.stringify(records, null, 2));

    // Records outside the shipped article JSON: nothing imports this directory.
    if (drafts) {
      fs.mkdirSync(path.join(dir, "content", "drafts"), { recursive: true });
      fs.writeFileSync(path.join(dir, "content", "drafts", "fixtures.json"), JSON.stringify(planted.map((item) => item.record), null, 2));
    }

    for (const variant of wikiVariants) {
      fs.writeFileSync(path.join(dir, "content", "wiki", `${variant.slug}.mdx`), variant.mdx(variant.slug, variant.title));
    }
    const registryPath = path.join(dir, "content", "content-registry.json");
    const registryRecords = JSON.parse(fs.readFileSync(registryPath, "utf8"));
    for (const variant of registry ? registryVariants : []) {
      registryRecords.push({ ...registryRecords[0], title: variant.title, slug: variant.slug, route: variant.route, summary: `${SENTINEL} registry fixture summary, ${variant.status}.`, status: variant.status });
    }
    fs.writeFileSync(registryPath, JSON.stringify(registryRecords, null, 2));
    const reservationPath = path.join(dir, "docs", "research-series-reservations.json");
    const reservations = JSON.parse(fs.readFileSync(reservationPath, "utf8"));
    reservations.reservations.push(reservationOnly);
    fs.writeFileSync(reservationPath, JSON.stringify(reservations, null, 2));
  }
  return dir;
}

function runWorker(dir, label) {
  const child = spawnSync(process.execPath, [here, "--worker"], { cwd: dir, encoding: "utf8", env: { ...process.env, NODE_ENV: undefined, OPENAI_API_KEY: "", ANTHROPIC_API_KEY: "", SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_URL: "" }, maxBuffer: 64 * 1024 * 1024 });
  const line = child.stdout.trim().split("\n").at(-1) ?? "";
  try {
    return JSON.parse(line);
  } catch {
    return { failures: [`${label}: worker did not return a result (exit ${child.status}): ${(child.stderr || child.stdout).slice(-600)}`], checks: 0 };
  }
}

// ---------------------------------------------------------------- worker
async function worker() {
  const root = process.cwd();
  const jiti = jitiFactory(here, { interopDefault: true, jsx: true, alias: { "@": root } });
  const failures = [];
  const hasControl = JSON.parse(fs.readFileSync(path.join(root, "content", "articles.json"), "utf8")).some((r) => r.slug === controlArticle.slug);
  const publishing = jiti(path.join(root, "lib/publishing.ts"));
  const content = jiti(path.join(root, "lib/content.ts"));
  const { buildLlmsTxt } = jiti(path.join(root, "lib/llms.ts"));
  const { localSearch, resolveAskContext } = jiti(path.join(root, "lib/search.ts"));
  const sitemap = jiti(path.join(root, "app/sitemap.ts")).default;
  const lifecycle = jiti(path.join(root, "content/research-lifecycle.ts"));
  const site = jiti(path.join(root, "content/site.ts"));
  let checks = 0;
  const expect = (ok, message) => {
    checks += 1;
    if (!ok) failures.push(message);
  };

  const needles = [{ label: "sentinel", value: SENTINEL }];
  for (const item of nonPublicArticles) needles.push({ label: `article ${item.variant} slug`, value: item.slug }, { label: `article ${item.variant} title`, value: item.title });
  for (const item of wikiVariants) needles.push({ label: `wiki ${item.status} slug`, value: item.slug }, { label: `wiki ${item.status} title`, value: item.title });
  for (const item of registryVariants) needles.push({ label: `registry ${item.status} slug`, value: item.slug }, { label: `registry ${item.status} title`, value: item.title });
  needles.push(
    { label: "reservation id", value: reservationOnly.id },
    { label: "reservation title", value: reservationOnly.title },
    { label: "reservation slug", value: slugify(reservationOnly.title) }
  );
  const queries = [SENTINEL, ...needles.filter((n) => n.label.endsWith("title")).map((n) => n.value), ...needles.filter((n) => n.label.endsWith("slug")).map((n) => n.value.replace(/-/g, " "))];

  const graph = publishing.buildKnowledgeGraph();
  const surfaces = {
    "publishing index": publishing.buildPublishingIndex(),
    "knowledge graph": { nodes: graph.nodes, relationships: graph.relationships },
    "public search index (also the Ask corpus and ingestion input)": content.buildPublicSourceIndex(),
    "publishing facets": publishing.getPublishingFacets(),
    "publication changelog": publishing.getPublicationChangelog(),
    "RSS": publishing.buildRssFeed("https://seri-ai.vercel.app"),
    "sitemap": sitemap().map((entry) => entry.url),
    "llms.txt": buildLlmsTxt("https://seri-ai.vercel.app"),
    "newsletter export": ["2026-12", "2099-01", "2026-07"].map((month) => publishing.buildMonthlyNewsletterExport(month)),
    "public domains": publishing.getPublicResearchDomains(),
    "static article routes": site.articles.map((a) => a.slug)
  };
  try {
    // jiti cannot load .tsx under this Node, so transpile the component with the repo TypeScript and wire "@/" imports to the sandbox.
    const nodeRequire = createRequire(path.join(repo, "package.json"));
    const React = nodeRequire("react");
    const { renderToStaticMarkup } = nodeRequire("react-dom/server");
    const ts = nodeRequire("typescript");
    const source = fs.readFileSync(path.join(root, "components/structured-data.tsx"), "utf8");
    const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020 } });
    const moduleExports = {};
    new Function("exports", "require", outputText)(moduleExports, (id) => (id.startsWith("@/") ? jiti(path.join(root, id.slice(2))) : nodeRequire(id)));
    const { StructuredData } = moduleExports;
    surfaces["JSON-LD"] = renderToStaticMarkup(React.createElement(StructuredData));
  } catch (error) {
    failures.push(`JSON-LD surface could not be rendered: ${String(error).slice(0, 200)}`);
  }
  for (const q of queries) {
    surfaces[`publishing search "${q}"`] = publishing.searchPublishingIndex({ query: q });
    surfaces[`public search "${q}"`] = content.searchPublicContent(q);
    const hits = localSearch(q);
    surfaces[`Ask retrieval "${q}"`] = hits;
    surfaces[`Ask context "${q}"`] = resolveAskContext(`Explain ${q}`, hits.map((hit) => hit.source));
  }
  const { POST: askPost } = jiti(path.join(root, "app/api/ask/route.ts"));
  for (const q of [SENTINEL, `Explain ${nonPublicArticles[0].title}`, `What does ${reservationOnly.title} say?`]) {
    const response = await askPost(new Request("http://localhost/api/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question: q }) }));
    const text = await response.text();
    expect(response.status === 200 && text.length > 200, `/api/ask returned ${response.status} with ${text.length} bytes; the harness cannot see Ask output`);
    surfaces[`POST /api/ask "${q}"`] = text;
  }

  expect(String(surfaces["JSON-LD"] ?? "").includes("application/ld+json"), "JSON-LD surface rendered no ld+json script");
  const serialized = Object.entries(surfaces).map(([name, value]) => [name, (typeof value === "string" ? value : JSON.stringify(value)).toLowerCase()]);
  for (const [name, text] of serialized) {
    for (const needle of needles) {
      expect(!text.includes(needle.value.toLowerCase()), `LEAK: ${needle.label} "${needle.value}" found in ${name}`);
    }
  }

  // Domains: empty domains stay unreachable until a public article references them.
  const domainIds = surfaces["public domains"].map((domain) => domain.id);
  expect(domainIds.includes("operational-intelligence"), "established domain operational-intelligence must be public");
  expect(!domainIds.includes("applied-intelligence"), "applied-intelligence is public without a published referencing article");
  expect(domainIds.includes("agentic-systems") === hasControl, `agentic-systems visibility (${domainIds.includes("agentic-systems")}) must equal whether a published article references it (${hasControl})`);
  const everything = serialized.map(([, text]) => text).join("\n");
  expect(!everything.includes("applied intelligence") && !everything.includes("applied-intelligence"), "Applied Intelligence (empty domain) appears on a public surface");

  // Deploy gate: the shipped article JSON must carry no unpublished record.
  const gated = lifecycle.nonPublicArticleRecords(site.allArticleRecords).map((a) => a.slug).sort();
  const planted = nonPublicArticles.map((a) => a.slug).sort();
  expect(JSON.stringify(gated) === JSON.stringify(planted), `deploy gate did not flag exactly the planted records; flagged ${JSON.stringify(gated)}`);

  // Positive control: a genuinely published record must reach every surface, or the harness is blind.
  if (hasControl) {
    const url = `/ideas/${controlArticle.slug}`;
    const q = controlArticle.title;
    const must = {
      "publishing index": surfaces["publishing index"].some((a) => a.url === url),
      "knowledge graph": graph.nodes.some((a) => a.url === url),
      "public search index": surfaces["public search index (also the Ask corpus and ingestion input)"].some((s) => s.url === url),
      "publishing search": publishing.searchPublishingIndex({ query: q }).some((a) => a.url === url),
      "public search": content.searchPublicContent(q).some((s) => s.url === url),
      "Ask retrieval": localSearch(q).some((hit) => hit.source.url === url),
      RSS: surfaces.RSS.includes(url),
      sitemap: surfaces.sitemap.some((u) => u.endsWith(url)),
      "llms.txt": surfaces["llms.txt"].includes(url),
      "static article routes": surfaces["static article routes"].includes(controlArticle.slug)
    };
    for (const [name, ok] of Object.entries(must)) expect(ok, `CONTROL: published fixture missing from ${name}; the harness cannot see a real leak`);
  }
  console.log(JSON.stringify({ failures, checks, surfaces: Object.keys(surfaces).length, needles: needles.length }));
}

// ---------------------------------------------------------- built output
function scanTree(dir, needles, skip = () => false) {
  const hits = [];
  const walk = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (skip(full)) continue;
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && fs.statSync(full).size < 64 * 1024 * 1024) {
        const text = fs.readFileSync(full, "latin1").toLowerCase();
        for (const needle of needles) if (text.includes(needle.toLowerCase())) hits.push(`${needle} in ${path.relative(dir, full)}`);
      }
    }
  };
  walk(dir);
  return hits;
}

function built() {
  const dir = sandbox({ fixtures: true, control: false, mutate: false, drafts: true, inRepo: true, registry: false });
  const needles = [SENTINEL, ...nonPublicArticles.flatMap((i) => [i.slug]), ...wikiVariants.map((v) => v.slug), reservationOnly.id, slugify(reservationOnly.title)];
  try {
    const build = spawnSync(path.join(repo, "node_modules", ".bin", "next"), ["build"], { cwd: dir, encoding: "utf8", env: { ...process.env, NODE_ENV: undefined }, maxBuffer: 256 * 1024 * 1024 });
    if (build.status !== 0) return { failures: [`fixture build failed: ${(build.stderr || build.stdout).slice(-800)}`], checks: 0 };
    const failures = [];
    // Wiki fixtures are read from disk by content/wiki at build time; non-published ones must not be rendered or bundled as text.
    // .nft.json files list traced input paths for server functions. They are not served; report them, do not fail on them.
    const all = scanTree(path.join(dir, ".next"), needles, (p) => p.includes(`${path.sep}cache${path.sep}`) || p.endsWith(".map"));
    const nextHits = all.filter((hit) => !hit.endsWith(".nft.json"));
    const traced = all.filter((hit) => hit.endsWith(".nft.json"));
    if (traced.length) console.log(`NOTE: ${traced.length} non-published file paths appear in .nft.json server traces (paths only, not served).`);
    const publicHits = scanTree(path.join(dir, "public"), needles);
    for (const hit of [...nextHits, ...publicHits]) failures.push(`LEAK (built): ${hit}`);
    return { failures, checks: needles.length * 2, built: true };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

// Real checkout: identifiers of records that exist today and are not public.
function realNonPublicNeedles() {
  const jiti = jitiFactory(here, { interopDefault: true, alias: { "@": repo } });
  const { getAllWikiNotes } = jiti(path.join(repo, "lib/content.ts"));
  const reservations = JSON.parse(fs.readFileSync(path.join(repo, "docs", "research-series-reservations.json"), "utf8")).reservations;
  const registry = JSON.parse(fs.readFileSync(path.join(repo, "content", "content-registry.json"), "utf8")).filter((r) => r.status !== "published");
  const wiki = getAllWikiNotes().filter((n) => n.status !== "published");
  return [
    ...reservations.flatMap((r) => [r.id, r.title, slugify(r.title)]),
    ...wiki.flatMap((n) => [n.slug, n.title]),
    ...registry.flatMap((r) => [r.slug, r.title, r.route])
  ];
}

function scanReal() {
  const needles = realNonPublicNeedles();
  const failures = [];
  const skip = (p) => p.includes(`${path.sep}cache${path.sep}`) || p.endsWith(".map") || p.endsWith(".nft.json");
  if (!fs.existsSync(path.join(repo, ".next"))) return { failures: ["real build output .next is missing; run next build before --built"], checks: 0 };
  for (const hit of [...scanTree(path.join(repo, ".next"), needles, skip), ...scanTree(path.join(repo, "public"), needles)]) failures.push(`LEAK (real build): ${hit}`);
  return { failures, checks: needles.length * 2 };
}

// ------------------------------------------------------------------ main
if (args.has("--worker")) {
  await worker();
} else {
  const failures = [];
  let checks = 0;
  const run = (label, options) => {
    const dir = sandbox(options);
    try {
      return runWorker(dir, label);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  };

  const withControl = run("fixtures + control", { fixtures: true, control: true });
  const noControl = run("fixtures only", { fixtures: true, control: false });
  for (const [label, result] of [["with published control", withControl], ["without control", noControl]]) {
    checks += result.checks;
    for (const f of result.failures) failures.push(`[${label}] ${f}`);
  }

  // Mutation check: a draft flipped to published must be caught, or this gate proves nothing.
  const mutated = run("mutation", { fixtures: true, control: true, mutate: true });
  const caught = mutated.failures.some((f) => f.includes("LEAK") && f.includes("zqxv-draft-fixture")) && mutated.failures.some((f) => f.includes("deploy gate"));
  if (args.has("--mutate")) {
    console.log(mutated.failures.slice(0, 12).join("\n"));
    console.log(`mutation caught: ${caught}, failures: ${mutated.failures.length}`);
    process.exit(caught ? 0 : 1);
  }
  if (!caught) failures.push("mutation check: flipping a draft fixture to published was NOT detected; the gate is not real");

  if (args.has("--built")) {
    for (const result of [scanReal(), built()]) {
      checks += result.checks;
      failures.push(...result.failures);
    }
  }

  if (failures.length) {
    console.error(failures.slice(0, 60).join("\n"));
    process.exit(1);
  }
  console.log(`Draft exclusion holds: ${checks} assertions across publishing index, search, graph, Ask corpus and retrieval, /api/ask, RSS, sitemap, llms.txt, JSON-LD${args.has("--built") ? ", .next and public/ of a fixture build" : ""}; mutation (draft flipped to published) is detected.`);
}
