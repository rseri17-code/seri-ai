# Editorial schema requests for Agent 5

Requests only. Agent 4 does not edit `lib/publishing.ts`, `lib/content.ts`, `content/research-metadata.ts` or any discovery projection. The template renders without every field below, so none of these block it. Each field is optional with the stated default. Reserved metadata must stay out of every public projection.

| # | Field | Type | Default when absent | Reason | Template input it feeds |
| --- | --- | --- | --- | --- | --- |
| 1 | `research.domain` | non-empty string, free text | row not shown | Classification needs a domain separate from series | `classification.domain` |
| 2 | `research.status` | enum `draft`, `in-review`, `published`, `revised` | row not shown | Classification status; `published` entries in `articles.json` could imply `published` | `classification.status` |
| 3 | `research.articleType` | enum `essay`, `reference-architecture`, `field-note`, `case-study` | row not shown | Article type is distinct from evidence `kind` (hypothesis, reference-architecture, validated-outcome), which is a claim-strength label | `classification.articleType` |
| 4 | `research.references[].id` | kebab-case identifier, unique per article | derive from list index, no stable cite ids | Stable anchors `ref-<id>` and in-text citation markers `{ref:<id>}` | `references[].id` |
| 5 | `research.references[].authors`, `.venue`, `.year`, `.note` | `string[]`, string, positive int, string; all optional | omitted from the entry | Structured entries instead of title and url only | `references[]` |
| 6 | `research.references[].url` | make optional (currently required) | entry rendered without a link | Books and standards without a stable public URL | `references[].url` |
| 7 | `research.diagrams[]` | array of `{ id: kebab, title: string, caption: string, nodes: [{ id, label, kind, rank }], edges: [{ from, to, type, basis? }] }` | no data-driven figures | Data-driven figures; node kinds and edge types are the closed enums in `app/ideas/_template/figure-model.ts` (`NODE_KINDS`, `EDGE_TYPES`) | `figures[]` |
| 8 | `article.sections[]` | array of `{ id: kebab, heading: string, level?: 2 or 3, blocks: ({ type: "p", text } or { type: "figure", figureId })[] }` | fall back to current `body: string[]` paragraphs and the existing `#section-N` anchors | Meaningful headings with stable anchors. Existing articles keep `body` untouched | `sections[]` |
| 9 | `versionHistory[]` | no change, already `{ version, date, note }` | n/a | Template consumes it as `revisions`. Request only that dates stay ascending and versions unique, which the template enforces at render | `revisions[]` |

## Notes

- Fields 7 and 8 are the only larger changes. If Agent 5 prefers, diagrams can live in a separate file under `content/` keyed by research id.
- The legacy `research.figures[]` (SVG `src`, `alt`, `caption`) stays valid. Both kinds can coexist.
- Series identity and installment number already exist as `research.series.title` and `research.series.number`. No change requested.
- `research.id` already exists and feeds `classification.researchId`.
- Validation: the template throws on dangling `{ref:}` or `{fig:}` markers, duplicate or reserved anchor ids, unplaced or twice-placed figures and out-of-order revision dates. Zod schemas can mirror those rules, but the render-time check is the fail-closed backstop.
- No request touches slugs, canonical URLs, node IDs or the reserved `ai-001` slot.
