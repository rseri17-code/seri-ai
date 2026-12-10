# SERI.AI 2.0 independent review

## Baseline

Native agent `/root/review`, branch `codex/seri-ai-2-review`, owns this evidence document. Baseline commit `0d072bebfe04291532ace872353c48fb8634759e`. The reviewer makes no implementation edits. The orchestrator owns the final integration and release recommendation.

| Gate | Baseline evidence |
| --- | --- |
| Static accessibility | Passed for 27 pages and 33 components |
| Security hygiene | Passed for 300 tracked files and 254 text files using the runner that permits child processes |
| Route integrity | Passed for 73 routes and artifacts |
| Deployment contract | Passed for configuration, 23 environment keys, Vercel headers, and fallback documentation |
| Public-safety scan | Five lexical matches in three pre-existing files. Reviewed as governance, provenance, and Ask boundary language. Scanner exit 1. |

The static accessibility gate checks source semantics and component contracts. Browser automation adds rendered WCAG checks and viewport measurements. Review of automated findings and manual keyboard checks informs the release judgment. Full WCAG 2.2 AA conformance requires broader manual coverage.

## Baseline browser evidence

Built the baseline with Next.js 16.3.6 using `next build --webpack` and served its production output on loopback. Chromium and axe ran on the Ideas index, the causal-graph article, Ask, and the Operations Room at 1440 × 900, 390 × 844, and 320 × 640. All 12 combinations returned HTTP 200, had one H1 inside `main`, had zero horizontal overflow and zero JavaScript exceptions, and exposed the skip link on the first Tab.

- Desktop shared chrome produced a serious `label-content-name-mismatch` on all four routes. The home link's accessible name omitted its visible subtitle.
- The Operations Room produced a serious `color-contrast` finding at all three widths. It points to the unstarted evidence-coverage status at `components/sre-reference-run.tsx:81`.
- Mobile Ideas, the article, and Ask had zero automated WCAG violations.
- Evidence is in `seri-ai-evidence/review/baseline-browser.jsonl` with desktop and mobile screenshots alongside it.

## Implementation review

The Ideas layout scopes the paper palette to the existing publishing routes. The implementation preserves the article URLs, uses the existing publishing and retrieval projections, and matches the author and article lifecycle to the same source data. The graph figure labels a hypothetical case and offers an accessible alternative in SVG. New webfonts are same-origin and carry licenses. Both representative Ideas pages use publication metadata, and the article adds author, version date and RSS metadata while keeping the original canonical.

The reserved article lives in a governance record. It has no article body or public route. Validators cover its isolation from publication discovery, public search, knowledge graph, and local Ask retrieval. The existing article provides a positive regression case across those surfaces. Future numbered records must have unique identifiers, series ordinals, explicit authors and ordered revision dates.
