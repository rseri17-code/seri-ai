# Knowledge and discovery integration, SERI.AI 2.0 Phase II

Agent 5. Base `b7a2ae1` (PR #20 head). Branch `claude/seri-ai-2-p2-knowledge`. Evidence in `/home/claude/evidence/knowledge/` (not committed).

## Result

No currently leaking path exists. A scan of the real build (`.next`, excluding `.nft.json`, cache and source maps, plus `public/`) for every non-public identifier in the checkout (reservation id, title, slug; the draft wiki note; non-published registry records) found zero hits. The stop condition did not trigger.

Three fail-open paths existed that no current content exercised. All three are closed, and every existing projection is byte-identical before and after (12 dumps diffed: publishing index, graph, public source index, ten search queries on both search paths, facets, changelog, RSS, sitemap, llms.txt, newsletter).

## 1. How a record becomes visible

Admission type: A = allow-list (fail closed), D = deny-list or implicit include (fail open). "Before" is `b7a2ae1`; "After" is this branch.

| Surface | Source of truth | Admission rule | Before | After |
| --- | --- | --- | --- | --- |
| Wiki notes | `content/wiki/*.mdx`, `readdirSync` glob on `.mdx`, frontmatter `status` | `getPublishedWikiNotes`: `status === "published"`. A missing status becomes the string "undefined" and is excluded | A | A (unchanged) |
| Articles | `content/articles.json` imported whole by `content/site.ts` | Before: none, every record was public and `articleAsset` hard-coded `status: "published"`. After: `isPublicArticle` in `content/research-lifecycle.ts` applied at the `articles` export and again in `lib/publishing.ts` and `lib/content.ts` | D | A |
| Registry | `content/content-registry.json` | Index mapped every status; source index filtered published; sitemap uses it for lastmod only | D at index, A at source index | A at index, plus deploy gate bans non-published records in the file |
| Patterns, principles, projects, products, publication spine, reference assets | Static JSON or TS | No lifecycle exists. Every record is public. `project.status` is maturity, not publication state | D (by design) | D (unchanged, not in scope; no unpublished state to leak) |
| Publishing index | `lib/publishing.ts` `collectAssets` | Before: all statuses, each consumer re-filtered. After: `buildPublishingIndex` filters `status === "published"` at the source. `buildEditorialIndex` keeps all statuses for admin only | D | A |
| Knowledge graph | `buildKnowledgeGraph` over the index | Before: nodes and edges for every status. After: inherits the published index | D | A |
| Facets | `getPublishingFacets` over the index | Before: tags, topics, authors from all statuses. Now published only. No app consumer today | D | A |
| Public search index, Ask corpus, ingestion input | `buildPublicSourceIndex` in `lib/content.ts` | Wiki and registry filtered by status; the other types are unconditional with a literal `status: "published"`; articles now filtered | mixed | A for lifecycled types |
| Publishing search | `searchPublishingIndex` | `status === "published"` | A | A |
| Ask retrieval and `/api/ask` | `localSearch` and `resolveAskContext` over `buildPublicSourceIndex` | Inherits the source index | A | A |
| RSS | `buildRssFeed` | `status === "published"`, first 50 | A | A |
| Sitemap | `app/sitemap.ts` | Static route list, published index, static `getShareableReferenceRoutes`. `contentRegistry` feeds dates only | A | A |
| llms.txt | `lib/llms.ts` | `status === "published"` and (canonical route or pattern or article), first 30 | A | A |
| JSON-LD | `components/structured-data.tsx` | Four hard-coded registry slugs, no status check | A on slug, no status | A on slug and status |
| Changelog, newsletter | `lib/publishing.ts` | `status === "published"` | A | A |
| `/ideas`, `/library`, `generateStaticParams` | `articles` export | Before: all records. After: the filtered export | D | A |
| Admin page | `buildEditorialIndex`, behind basic auth in `proxy.ts` | All statuses, intentionally | D (protected) | D (protected, now explicit) |
| `public/` | Next serves every file | No admission control possible. Files are tracked static assets; the one generated file is `eval-report.json` | D (platform) | D, covered by scan |
| `.next` output | Whole-file JSON imports; `content/wiki` traced for server functions | Bundled regardless of status (see finding 3) | D | Deploy gate plus scan |
| `docs/research-series-reservations.json` | Read by validators only | Not imported, not under `public/`, absent from `.next` | A | A |

## 2. Identifier and URL preservation

`scripts/generate-golden-ids.mjs` writes `docs/seri-ai-2-phase2/golden-ids.json` (63 index ids, 63 graph nodes, 92 source ids, 72 sitemap URLs, 50 RSS items, 40 llms.txt entries). It was generated and committed from the baseline before any library change (commit `c0b7a53`). `scripts/validate-golden-ids.mjs` fails on a removed or changed id, canonical URL, asset type, status, RSS link or title. RSS (50) and llms.txt (30) are capped, so a golden item may leave a capped list only when at least as many new items displaced it. Corrupting the golden file (moved URL, phantom id) fails with exit 1.

## 3. Draft exclusion test

`scripts/validate-draft-exclusion.mjs` copies the app to a temp directory and plants fixtures from `scripts/fixtures/draft-exclusion/fixtures.mjs` (test-only; nothing imports it). Sentinel `ZQXV-SENTINEL-7F3A91C4`.

| Fixture | Planted as |
| --- | --- |
| draft, reserved, in-review, superseded | article, `research.lifecycle` set |
| published but synthetic | article, `lifecycle: published` with `synthetic: true` at research level and again at top level |
| research record with no lifecycle | article |
| malformed lifecycle `"Published"` | article |
| legacy-shaped draft | article with top-level `lifecycle: draft`, no research object |
| draft, review, approved, archived | wiki `.mdx` |
| planned, draft | registry record |
| reservation-only | extra entry in a copy of the reservation JSON |
| control | genuinely published article, domain `agentic-systems`, must appear everywhere |

Surfaces asserted clean for every sentinel, slug and title: publishing index, knowledge graph, public source index (Ask corpus and ingestion input), publishing and public search, `localSearch` and `resolveAskContext` for the sentinel, each title and each slug, `POST /api/ask`, facets, changelog, RSS, sitemap, llms.txt, newsletter exports, rendered JSON-LD, static article params. About 10,000 assertions. `--built` (in `npm run build`) also runs `next build` on a fixture copy and scans `.next` and `public/`, then scans the real build for real non-public identifiers.

Mutation check: flipping the draft fixture to published makes the gate fail with 317 failures (`evidence/mutation-check.log`) and the suite asserts this on every run. The positive control proves the harness can see a real published record on ten surfaces.

## 4. Taxonomy integration

Additive only. New zod-free `content/research-lifecycle.ts` (kept out of the client barrel) holds: lifecycle states `draft, reserved, in-review, published, superseded`; the allow-list `["published"]`; the series registry (`architecting-intelligence`); the domain registry (`operational-intelligence` established; `agentic-systems`, `applied-intelligence` identifiers only, no description); `isPublicArticle`; `publicResearchDomains`. `content/research-metadata.ts` gains optional `lifecycle`, `synthetic`, `domain`, `articleType`, `classification`. Revision history stays on `Article.versionHistory`; installment id and ordinal stay `research.id` and `research.series.number`. `kind` remains the evidence classification.

Admission rule, in order: `synthetic: true` is never public; an explicit lifecycle must be `published`; a research record with no lifecycle is not public; a legacy article with neither keeps current behaviour. `getPublicResearchDomains()` returns established domains plus any referenced by a published article. A published article's domain title is added to its search tags only when set, so existing output is unchanged.

## Findings, ranked

1. Articles were implicit-include. Any record added to `content/articles.json` was published on every surface. Fixed with the allow-list above.
2. The publishing index, graph and facets carried every status and relied on each consumer to filter. Now filtered at the source.
3. Whole-file JSON imports ship every record into server chunks. A planted non-published registry record reached `.next/server` (not `static/`, not `public/`). Draft articles therefore cannot live in `articles.json` either. The deploy gate fails if either file contains a non-public record. Drafts belong in an unimported location such as `content/drafts/`; the built test proves such records leave no trace.
4. Non-published wiki `.mdx` paths appear in `.nft.json` traces (the real `draft-agentic-sre-framework.mdx` is in 14). Paths only, not served. Not fixed (`next.config.ts` is outside this agent's ownership).
5. "Agentic Systems" already appears as a theme or category on published content, so the reserved domain cannot be hidden by string. Only the `research.domain` identifier is gated. "Applied Intelligence" appears nowhere and the gate asserts it stays absent.
6. RSS and llms.txt caps silently drop older items when new ones publish. Existing behaviour; the golden test encodes the displacement rule.

## Cross-owner edits (small, for merge awareness)

`content/site.ts` (the `articles` export and two optional `Article` fields), `app/admin/page.tsx` (one import swap to `buildEditorialIndex`), `components/structured-data.tsx` (one filter), `package.json` (three validators), `.gitignore` (sandbox pattern). Agent 4 should expect `articles` to be filtered and should not read `allArticleRecords`.

## Owner decisions

- Confirm unpublished articles live outside `content/articles.json` and `content-registry.json`, and name the directory (`content/drafts/` assumed).
- Confirm `superseded` leaves the public index. That follows the brief; it would retire a canonical URL if a published article were ever superseded. The golden test would catch it.
- Decide whether to exclude non-published wiki files from function traces.
- Decide whether `articleType` and `classification` need enumerated values; they are free identifiers today.

## Not verified

Provider-backed Ask and the Supabase vector store (stale rows are not reconciled on re-ingestion, per the knowledge handoff); the deployed Vercel output; Agent 4's schema requests.
