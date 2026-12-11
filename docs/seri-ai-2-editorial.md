# SERI.AI 2.0 editorial handoff

The Editorial Architect owns the additive article schema and publishing-index projection on `codex/seri-ai-2-editorial`. The integration branch owns the final diff and release decision. The Chief Architect reviewed the proposed contract and requested the publishing schema run in validation only to avoid adding Zod to client bundles.

## Baseline

`content/articles.json` supplies published essays to Ideas, the publishing index, and the public retrieval corpus. The publishing index feeds related assets, the knowledge graph, sitemap, RSS, changelog and newsletters. Existing article asset IDs use `article:<slug>` and canonical paths use `/ideas/<slug>`. Author attribution defaults to Ravikanth Seri, and legacy entries have a single history item dated from the article's existing publication date.

## Publication contract

A published article may provide `author`, chronological `versionHistory` entries with `version`, `date`, and `note`, and a `research` object. The last revision date supplies the publication index's `updatedAt`. The research object carries a stable `id`, `series` identity and positive `number`, one evidence `kind` (`hypothesis`, `reference-architecture`, `validated-outcome`), `references`, original SVG `figures` with intrinsic dimensions and accessible text, and explicitly `related` public paths. Related asset suggestions prioritize these paths when they resolve to published index entries. The existing graph relation type, public URLs and node IDs carry forward. The publishing index adds the series title and stable research ID as search tags when present.

Add metadata with an approved article in the canonical JSON, retain its original date and slug when revising, and append dated history entries. Evidence classification and figures require editorial and public-safety review. Publication-engine schema validation can check form and integrity. Reviewers establish whether evidence supports a classification. No existing article was assigned a new series number or evidence status.

## Reserved flagship slot

`docs/research-series-reservations.json` reserves `ai-001` for **The Architecture of Understanding**, number 1 of **Architecting Intelligence**. The reservation carries a title and identifiers. The application imports published articles from `content/articles.json`. Publishing slot 1 requires an owner-approved article and a coordinated removal of its reservation. Existing Operational Intelligence doctrine, publication spine and URLs are unaffected by the reservation.

## Integration and evidence

The Frontend Architect owns the article page presentation and SEO metadata, using `PublishingAsset.research`, `updatedAt`, `author`, history, and related assets. The Knowledge Engineer owns public retrieval projection and deploy-guard checks in `scripts/validate-publishing-discovery.mjs`, which must parse each optional research object with the schema in `content/research-metadata.ts` and exclude reserved metadata from all public projections. Independent review is pending.

Local checks passed publishing discovery for 63 assets and 50 RSS entries, knowledge graph health for 8,071 relationships, discovery metadata, copy ownership for 26 visitor-facing pages, changed-file ESLint, and TypeScript. The ruled-copy gate reported two homepage pins and the content gate reported five homepage positioning pins. Both failures matched a clean archive of baseline commit `0d072be`. Full integrated validation is owned by the Release Engineer.
