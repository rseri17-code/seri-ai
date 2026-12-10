# SERI.AI 2.0 execution ledger

Baseline `0d072be` on `origin/main`. Integration is owned by the Codex orchestrator on `codex/seri-ai-2`. Each specialist works in a dedicated checkout rooted at `/workspace/seri-ai-worktrees`. Only the orchestrator integrates changes and decides release readiness after independent review.

| Native agent | Branch suffix | Ownership | Dependency and handoff |
| --- | --- | --- | --- |
| Chief Architect | architecture | Capability audit, shared contract review | Architecture decision record and review of publishing and retrieval |
| Design Director | design | Editorial design tokens and font assets | Frontend consumes scoped tokens, reviewer measures browser contrast |
| Frontend Architect | frontend | Existing Ideas catalog and article routes | Depends on design tokens and editorial read contract |
| Editorial Architect | editorial | Publication schema, series, version lifecycle and metadata | Chief Architect reviews public contracts, Knowledge Engineer checks projections |
| Knowledge Engineer | knowledge | Public registry, graph, retrieval and Ask projections | Depends on editorial schema and published-only admission |
| Independent Reviewer | review | Accessibility, safety and regressions | Reviews integrated feature independently, owns no implementation |
| Release Engineer | release | Baseline and release evidence | Depends on installed locked dependencies and integrated feature |

## Decisions and evidence

- Reuse the Ideas routes and existing publication pipeline. The reserved installment has a stable internal ID and remains outside public indexes and answer sources.
- Apply the publication palette within the Ideas routes. Preserve homepage copy, navigation and Operational Intelligence doctrine.
- The baseline test and build failed at stale homepage pins from before the 2026-10-27 thesis revision. The integration branch updates those specific assertions against currently published text and retains the hero and action invariants. Standalone content, ruled-copy and coherence checks pass with the correction.
- Existing release gates remain in force. No production deployment or merge is authorized.

## Specialist handoff receipts

| Specialist | Source commit | Status |
| --- | --- | --- |
| Chief Architect | `54643f1`, `44b59ff` | Audit and additive shared-contract review integrated |
| Design Director | `8c24caf` | Palette, fonts, licenses and contrast checks integrated |
| Frontend Architect | `17d76da` | Ideas routes and original illustrative SVG integrated |
| Editorial Architect | `12ea20a` | Publishing schema and owner-review reservation integrated |
| Knowledge Engineer | `d9d9bc5` | Corpus projection and draft-exclusion release assertions integrated |
| Independent Reviewer | `d5db229`, `41032b8` | Baseline and integrated browser review recorded |
| Release Engineer | `a9b359b` | Baseline, build and Chromium comparison evidence recorded |

The integrated test suite passed all 124 deterministic Ask fixtures. The full default production pipeline passed on integrated implementation commit `5723943`, including 72 prerenders, 10 rendered-route contracts, and performance budgets. Subsequent lint remediation escaped JSX apostrophes without changing the rendered copy and retained the performance manifest parse. The Independent Reviewer observed zero automated WCAG A/AA findings in 12 route and viewport combinations and verified mobile contents navigation, the reservation's HTTP 404 and local Ask citations. The standalone public-safety scanner retained five inherited lexical matches with zero added matches. The Vercel connector could not locate the project. GitHub deployment history confirms a Vercel Git integration for branch previews.
