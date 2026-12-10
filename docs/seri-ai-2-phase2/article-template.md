# Research article template

Status: template only. It is not wired to any route and publishes nothing. The reserved flagship manuscript is owner-gated and is not part of this work.

## Files

| File | Role |
| --- | --- |
| `app/ideas/_template/figure-model.ts` | Figure data types, vocabularies, validation, layout, plain-language description |
| `app/ideas/_template/research-figure.tsx` | Server component: SVG from data, numbered caption, legend, table alternative |
| `app/ideas/_template/article-data.ts` | Article data contract and fail-closed validation |
| `app/ideas/_template/research-article.tsx` | Template: classification, contents, sections, citations, references, revisions |
| `app/ideas/_template/research-article.css` | Styles, editorial tokens only, `research-` prefix |
| `scripts/fixtures/synthetic-article.fixture.ts` | Synthetic fixture, outside `app/`, never imported by the app |
| `scripts/render-article-fixture.mjs` | Renders the fixture with `react-dom/server` to a standalone HTML file |
| `scripts/validate-fixture-absent.mjs` | Greps build output and shipped paths for the sentinel, slug and marker text |
| `scripts/lib/ts-hooks.mjs`, `ts-register.mjs` | Test-only module hooks for `.ts`, `.tsx` and `.css` |

`_template` is a private folder in the App Router, so it creates no route.

## Data contract (`ArticleData`)

| Field | Required | Notes |
| --- | --- | --- |
| `title`, `dek`, `author` | yes | |
| `notice` | no | Visible boxed banner. Used by the fixture. Omit for real articles |
| `classification.seriesTitle`, `.installment`, `.domain`, `.status`, `.articleType`, `.researchId` | no | Each row shows only if present. `installment` requires `seriesTitle`. Status: draft, in-review, published, revised. Type: essay, reference-architecture, field-note, case-study |
| `sections[]` | yes | `{ id, heading, level 2 or 3, blocks }`. `id` is the stable anchor, kebab-case, unique, not `contents`, `references`, `revision-history` or `main`. Blocks: `{type:"p", text}` or `{type:"figure", figureId}` |
| `figures[]` | no | `FigureData`, each placed exactly once, numbered in reading order |
| `references[]` | no | `{ id, title, authors?, venue?, year?, url? (https), note? }`. Number is list position |
| `revisions[]` | yes | `{ version, date YYYY-MM-DD, note }`, ascending dates, unique versions. First entry is Published, last is Updated and Current |

Inline markers in paragraph text: `{ref:id}` renders `[n]` linking to `#ref-id`, with its own id `cite-id-k`. `{fig:id}` renders "Figure n" linking to `#fig-id`.

## Anchors and navigation

- Sections: `#<section id>`. A visible `#` permalink sits beside each heading with an accessible name.
- Figures: `#fig-<id>`. References: `#ref-<id>`. Citations: `#cite-<id>-<k>`. Group anchors: `#references`, `#revision-history`.
- Each reference lists "Cited in text" back-links, one per citation occurrence.
- Contents is the first element after the header in DOM order. Left sticky rail at 64rem and wider, stacked above the body below that. Tab order equals reading order.

## Figures

`FigureData`: `id`, `title`, `caption`, `nodes[{id,label,kind,rank}]`, `edges[{from,to,type,basis?}]`.

- Node kinds: source, layer, artifact, human, observation, hypothesis, missing-evidence. Kind is shown as text and by outline style, never by color alone.
- Edge types: reads-from, cites, requires-approval, explains, requires, derives-from. Each has a distinct dash pattern and a text label on the line. Arrows point at the thing acted on.
- Layout is computed: top to bottom by `rank`, at most two nodes per rank, same-rank edges rejected, at most one skip-rank edge per side (margin lane). Violations throw.
- Output: `<svg role="img">` with `<title>` and `<desc>` (generated sentence per relationship), visible "Figure N." caption, legend, and a closed `<details>` holding a node table and a relationship table with a Basis column.
- Relationships come from the Operational Intelligence reference architecture: layer inputs (sections 4.4, 4.5, 4.6, 4.8, 4.10), evidence relationship types and hypothesis fields (section 5), approval boundaries (sections 3 and 7). `basis` records the section.
- The existing `CausalGraphFigure` is untouched so its published rendering stays byte-identical. Figure 2 in the fixture expresses the same structure (observation, two competing explanations, missing evidence) as data. Migrating the published article to the data-driven figure is an owner decision because it changes SVG geometry.

## Fail-closed fixture

The fixture has no route. It is rendered by `node --import ./scripts/lib/ts-register.mjs scripts/render-article-fixture.mjs <out.html>`. `npm run build` runs `validate:fixture-absent` right after `next build`. The check fails if the sentinel, slug or "SYNTHETIC TEST CONTENT" appears in `.next`, `out`, `public`, `app`, `components`, `lib`, `content`, `memory` or `supabase`.

## Mapping from schema requests

| Request in `editorial-schema-requests.md` | Template input |
| --- | --- |
| 1 `research.domain` | `classification.domain` |
| 2 `research.status` | `classification.status` |
| 3 `research.articleType` | `classification.articleType` |
| `research.series.title`, `.number`, `research.id` (exist) | `classification.seriesTitle`, `.installment`, `.researchId` |
| 4, 5, 6 reference fields | `references[]` |
| 7 `research.diagrams[]` | `figures[]` |
| 8 `article.sections[]` | `sections[]` |
| 9 `versionHistory[]` (exists) | `revisions[]` |

Until fields land, an adapter maps what exists. Missing optional fields drop their rows, and legacy `body` articles keep the current page.

## Wiring a real article later

Import `ResearchArticle` in a page, build `ArticleData` from the publishing index, and keep the page's metadata generation as is. `app/ideas/[slug]/page.tsx` is deliberately not modified here.
