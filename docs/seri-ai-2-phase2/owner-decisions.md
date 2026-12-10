# SERI.AI 2.0 Phase II: remaining owner decisions

Status: PR #20 is draft. Nothing merged or deployed. A1, A2 step 1, A3, A4 and F6 were approved on 2026-12-10 and are applied or in progress; see the stacked draft PR. Items are ordered by how much they block or how cheap they are to close. "Recommend" is the lane's view, not a ruling.

## A. Approve or reject now (small, concrete)

| # | Decision | Why it needs you | Recommend |
| --- | --- | --- | --- |
| A1 | Fix the hero's second CTA. `app/page.tsx:129` uses `text-ink` on the dark page, 1.00:1, so "Explore the body of work" is invisible. It is on `main` today, not introduced by PR #20. One-line change: `text-ink` to `text-white`. Label and href stay frozen. | Frozen primary CTA, `validate:ruled` territory. Confirmed by two agents and by hand. | Approve. |
| A2 | Make `/ideas` reachable. It has no inbound link from nav, footer, Library or home, and articles do not link back. | Nav is frozen at five items plus Ask. | Step 1, no frozen contract touched: add an "All essays" link on each article and a link from Library. Step 2, later: repoint Writing to `/ideas`. |
| A3 | Vercel Preview verification. The release agent hit a permission prompt for read-only project listing and nobody answered it. Only team `seriz1` was found. | Needs your approval of read-only Vercel calls, or confirm the Preview in the dashboard. Protection is not to be touched either way. | Approve read-only calls. |
| A4 | Where the integrated work goes. It lives on local branch `claude/seri-ai-2-phase2-integ`. | Pushing is yours. `codex/seri-ai-2` belongs to Codex. | Push the branch and open a draft PR stacked on `codex/seri-ai-2`. PR #20 stays draft. |

## B. Dependencies

| # | Decision | Detail |
| --- | --- | --- |
| B1 | Two major bumps were taken to reach audit 0: zod 3 to 4 and openai 5 to 6. | Test, build, lint, typecheck and the mock-driven Ask LLM validators pass. The live provider path (Groq through the OpenAI SDK) is not exercised. Verify on a Preview with the provider configured before any production move. |
| B2 | openai 7.x | Needs `engines.node` raised from `>=20.18.0` to `>=22`. Not taken. |
| B3 | posthog-js is held at 1.396.6 | The newest release adds a 387 KB client chunk against the 254 KB budget. Raise the budget or stay held. |
| B4 | `sharp` override at 0.35.6 | Keep, or drop once the upstream dependency catches up. |

## C. Public safety

| # | Decision | Detail |
| --- | --- | --- |
| C1 | `SECOND_BRAIN.md:3` advertises the name of a repo that is not public | Suggested replacement is in `public-safety-scan.md`. No edit applied. |
| C2 | Scanner exits 1 on five inherited lines | Four are false positives, one is C1. It is outside `npm test`, so nothing is blocked, but the signal is permanently red. An allowlist is your call. |

## D. Strategy (from `strategy-alignment.md`, D1 to D7)

1. Is "Architecting Intelligence" a series under your byline, or a platform brand above you? NORTH_STAR says the person and the work are inseparable. The name fits the first reading and competes under the second.
2. What does "independent platform" mean in practice: separate domain, separate brand, or a distinct editorial surface?
3. Is Agentic Systems a sibling of Operational Intelligence or inside it? Agentic SRE is already filed under Operational Intelligence, and two published essays use Agentic Systems as a theme.
4. Rule: a domain becomes visible only after two published pieces reference it. Applied Intelligence has no evidence anywhere in the repo and stays empty.
5. One visible name for the surface now called Writing, Library and Ideas.
6. Canonical host.
7. A new top-level section would break the nav freeze and the no-new-routes freeze. Not recommended now. Recommended path is Option B, with a Phase 0 that moves zero URLs.

## E. Knowledge and editorial

| # | Decision |
| --- | --- |
| E1 | Directory for unpublished drafts. Assumed `content/drafts/`. Drafts cannot live in `articles.json` or `content-registry.json`, because whole-file JSON imports bundle every record into server chunks. A deploy gate enforces it. |
| E2 | Does `superseded` leave the public index? Currently yes. |
| E3 | The draft wiki note shows up by path in function trace files. Not served, not fixed. Exclude non-published wiki files from traces? |
| E4 | `articleType` and `classification` as enumerated values or free identifiers. |
| E5 | The article template is not wired into `app/ideas/[slug]/page.tsx`. Of Agent 4's nine schema requests, `domain` and `articleType` exist now; status, structured references, `diagrams` and `sections` do not. Wiring is a follow-up that touches published article rendering and needs its own review. |
| E6 | Migrate the published causal-graph figure to the data-driven figure component, or keep the hand-built SVG. |
| E7 | The build chain now runs `validate:golden-ids`, `validate:draft-exclusion`, `validate:draft-exclusion-built` and `validate:fixture-absent`. Accept the `package.json` wiring? |
| E8 | The reservation file stores no slug for the reserved manuscript, so a reserved-route 404 check against a Preview cannot be written. Fail-closed still holds because no route exists. Store a slug, or keep it unrouted until you approve the final manuscript. |
| E9 | RSS lists 3 of 13 articles. Confirm that is intended. |

## F. Design

| # | Decision |
| --- | --- |
| F1 | Paper reading surfaces framed by dark instrument surfaces, or keep the whole site dark. This decides the Ideas seam. |
| F2 | Hero portrait: the prototype omits it. |
| F3 | Em dashes in the frozen hero copy. Changing them means repointing pins in `validate-ruled-copy.mjs`. |
| F4 | A third primary-styled CTA sits in the homepage closing section. |
| F5 | Discovery proposals: a search box, a `?classification=` parameter, a series line. |
| F6 | `/search` overflows 78 px at 390 px width. Not frozen, not fixed here. Approve the small fix (`w-full min-w-0` on the selects). |

## G. Not decided and not done

- The Architecture of Understanding is not written, drafted, indexed or routed. It stays that way until you approve the final manuscript.
- No Lighthouse scores, real-device checks, screen-reader passes or production checks exist. Do not quote any.
