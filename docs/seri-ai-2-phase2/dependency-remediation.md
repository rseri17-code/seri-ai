# Dependency remediation, SERI.AI 2.0 Phase II (security lane)

Base: `b7a2ae1` (PR #20 head). Baseline: `npm audit` 16 findings (2 critical, 5 high, 9 moderate). Final: 0 findings.
Evidence: `/home/claude/evidence/security/` (`audit-after.json`, `audit-before-rerun.json`, per-batch test and build logs).
Baseline was re-run in this worktree after `npm ci` and matched `/home/claude/evidence/audit-baseline.json` exactly.

## Commits

| Batch | Commit | Change | Audit before to after |
|---|---|---|---|
| 1 | `fa030ad` | `next` and `eslint-config-next` 16.3.6 to 16.5.1 (exact pins kept aligned) | 16 to 16 (critical 2 to 1, high 5 to 6; next re-flagged high only via sharp) |
| 2 | `06f7536` | `sharp` override 0.35.4 to 0.35.6; lockfile-only `npm update` of named transitive packages | 16 to 2 (critical 0, high 2) |
| 3 | `367b565` | `zod` 3.25.76 to 4.6.7, `openai` 5.23.2 to 6.49.0, five import lines | 2 to 0 |

Every batch: `npm test`, `npm run build` and `npx eslint .` green before commit. `npm audit fix` was never run. No `--force`.
ESLint stays on 9.39.5 (CLAUDE_HANDOFF.md pin). `eslint-config-next` stays exactly aligned with `next` (16.5.1 both). `browserslist` override 4.29.1 untouched. The `sharp` override was repointed (0.35.4 to 0.35.6) because 0.35.4 is in the advisory range; this is a patch bump of an existing owner pin.

## Findings (16 of 16)

Class key: SRV = production runtime server, CLI = production runtime client bundle, BLD = build-time only, DEV = dev/lint only.
Exploitability assumes Vercel, static prerender plus route handlers `/api/ask`, `/api/contact`, `/api/subscribe`, `/api/ingest`, no untrusted ZIP, SVG or HTML input.

| # | Package, installed (baseline) | Advisory | `npm ls` path | Class | Our code reaches vulnerable path? | Exploitability here | Fix, semver-major? | Regression risk | Decision |
|---|---|---|---|---|---|---|---|---|---|
| 1 | next 16.3.6 (direct) | 16 advisories, critical aggregate. Examples: GHSA-2464-fhr4-w9xw image-optimizer RCE via SVG, GHSA-673q-mjm6-r5xr `use cache` typed-array RCE, GHSA-p3m5-59mp-jv5r Server Actions DoS, cache poisoning and cache leak set | `seri-ai > next` | SRV | Partly. No `use cache`, `unstable_cache`, `draftMode`, Server Actions or edge-runtime routes (grep of app, lib, components, proxy.ts). `next/image` is used with `unoptimized` at `app/ideas/[slug]/page.tsx:132`, no `images` config in `next.config.ts`. `next/og` ImageResponse at `app/opengraph-image.tsx:1`, `app/icon.tsx:1`, `app/apple-icon.tsx:1` (static, no dynamic params) | Low for most: the cache and Server Action advisories need features we do not use, self-hosted ones do not apply on Vercel. Image optimizer endpoint still exists by default; Vercel runs its own optimizer. Treated as real because it is the framework | 16.5.1, no (minor in 16.x) | Low to medium. Build, 72 prerenders, rendered-route and performance budgets pass | Fixed, `fa030ad` |
| 2 | cross-spawn 7.0.6 | GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh, GHSA-w3gc-668g-rf8f (Windows command and argument injection) | `eslint@9.39.5 > cross-spawn` | DEV | No. No `child_process` or spawn in app, lib, components, proxy.ts. Only ESLint uses it | None. Windows-only and fed by our own tooling arguments, not input | 7.1.2, no | Low | Fixed, `06f7536` |
| 3 | dompurify 3.4.14 | 7 advisories, GHSA-p98j-92pf-mc4p (IN_PLACE hook DOM XSS), GHSA-qm7q-q8h9-jg8q and GHSA-hrxw-jjj6-2g2j (SAFE_FOR_TEMPLATES bypass), GHSA-c6gr-qvv4-5v3f (SMIL on xhtml), others | `posthog-js@1.396.6 > dompurify` | CLI (dynamic import, only when `NEXT_PUBLIC_POSTHOG_KEY` is set, `components/analytics.tsx:13`) | We never call DOMPurify. posthog-js uses it internally. Init disables autocapture and session recording (`components/analytics.tsx:14-20`). Which posthog internal paths call it was not traced | Low. All advisories need attacker-controlled HTML fed to sanitize with non-default options. We feed none | 3.5.1, no (lockfile-only, posthog range allows it) | Low | Fixed, `06f7536` |
| 4 | fflate 0.4.8 | GHSA-px8p-9vwx-vf98 (`unzipSync` infinite loop on malformed ZIP64) | `posthog-js@1.396.6 > fflate` | CLI | No. We call no unzip. posthog-js bundles it, likely for gzip of event payloads (not verified) | None. No ZIP input | 0.4.9, no | Low | Fixed, `06f7536` |
| 5 | minimatch 10.2.6 (flagged instance; 3.1.5 instances are outside the range) | GHSA-g3hv-75wg-m249 (globparts DoS), GHSA-c859-jr93-m5j4 (`escape()` mismatch) | `eslint-config-next > typescript-eslint > @typescript-eslint/typescript-estree > minimatch` | DEV | No. Lint toolchain only | None. Patterns come from tool config | 11.0.12 (via typescript-estree 8.75.0), no | Low. Lint still clean | Fixed, `06f7536` |
| 6 | openai 5.23.2 (direct) | Flagged only through its zod peer range (4.55.0 to 5.23.2 via zod, GHSA-mrhx-c7xc-m3w5) | `seri-ai > openai` | SRV | Usage is `chat.completions.create` at `lib/ask-answer.ts:133` and `embeddings.create` at `lib/ai.ts:686`. No zod helpers (`zodResponseFormat` and friends) anywhere | None directly. The advisory is the zod finding (row 10), not an openai bug | npm suggests 7.72.0 (major). Applied 6.49.0 (major, clears range). 7.x declares node >=22, package.json engines allow >=20.18 | Medium by label, low in practice: two methods, typecheck clean, evals pass 124 of 124 | Fixed, major upgrade judged trivial. 7.x deferred (see owner decisions) |
| 7 | postcss-selector-parser 6.1.4 | GHSA-rj75-hqrm-r3gf (quadratic parse, CPU exhaustion) | `tailwindcss@3.4.19 > postcss-selector-parser` (also via postcss-nested) | BLD | No direct use. Tailwind parses our own class and CSS sources at build | None. No untrusted CSS | 6.1.6, no | Low. Build and visual-QA validators pass | Fixed, `06f7536` |
| 8 | sharp 0.35.4 (override) | GHSA-wq5f-xc86-pv6w (librsvg CVE-2026-96889) | `next > sharp` (pinned by `overrides.sharp`) | SRV/BLD (image optimizer dependency of next) | No. No `sharp` import in repo. `next/image` call is `unoptimized` (`app/ideas/[slug]/page.tsx:132`) | Low. Needs untrusted SVG through the optimizer. Our SVGs are first-party static files | 0.35.6, no (override edit) | Low. Build green | Fixed, `06f7536` |
| 9 | source-map-js 1.2.1 | GHSA-68fv-2mgg-jv7q (event-loop DoS on indexed source-map sections) | `postcss@8.5.26 > source-map-js` | BLD | No direct use. postcss reads maps it generated | None. No untrusted source maps | 1.3.0, no | Low | Fixed, `06f7536` |
| 10 | zod 3.25.76 (direct) | GHSA-mrhx-c7xc-m3w5 (memory exhaustion on oversized constrained collections) | `seri-ai > zod`; also `openai`, `eslint-plugin-react-hooks > zod`, `zod-validation-error` | SRV (route handlers), BLD (content schema) | Yes, lightly. Only collection on a request path is `history` array at `app/api/ask/route.ts:33-40`, capped by `.max(ASK_HISTORY_TURN_LIMIT)` after a 16 KB body cap (`ASK_BODY_MAX_BYTES = 16_000`). Other routes take strings, enums, booleans only. `z.array` in `content/research-metadata.ts:17,18,25` parses our own content at build | Low. Body cap bounds the array before zod sees it | 4.6.7 (major; no 3.x fix exists) | Medium by label. Schemas use only stable surface; probe of default, optional, `.or(literal(""))`, email, url matched v3 behaviour. Needed one tooling fix, see below | Fixed, major upgrade judged trivial |
| 11 | typescript-eslint 8.70.1 | Chain finding (via estree, utils, parser, plugin) | `eslint-config-next > typescript-eslint` | DEV | No | None | 8.75.0, no | Low. `eslint .` clean | Fixed, `06f7536` |
| 12 | @typescript-eslint/eslint-plugin 8.70.1 | Chain finding (via type-utils, utils) | `typescript-eslint > @typescript-eslint/eslint-plugin` | DEV | No | None | 8.75.0, no | Low | Fixed, `06f7536` |
| 13 | @typescript-eslint/parser 8.70.1 | Chain finding (via typescript-estree) | `typescript-eslint > @typescript-eslint/parser` | DEV | No | None | 8.75.0, no | Low | Fixed, `06f7536` |
| 14 | @typescript-eslint/type-utils 8.70.1 | Chain finding (via estree, utils) | `typescript-eslint > @typescript-eslint/eslint-plugin > type-utils` | DEV | No | None | 8.75.0, no | Low | Fixed, `06f7536` |
| 15 | @typescript-eslint/typescript-estree 8.70.1 | Chain finding (via minimatch, row 5) | `typescript-eslint > @typescript-eslint/typescript-estree` | DEV | No | None | 8.75.0, no | Low | Fixed, `06f7536` |
| 16 | @typescript-eslint/utils 8.70.1 | Chain finding (via typescript-estree) | `typescript-eslint > @typescript-eslint/utils` | DEV | No | None | 8.75.0, no | Low | Fixed, `06f7536` |

Rows 3 and 4 note: installed versions shown are from the baseline tree; after batch 2 they are dompurify 3.5.1 and fflate 0.4.9 (`npm ls` confirmed).
The "Class" for Next is SRV even though most pages are static, because route handlers and the proxy run server side.

## Code change forced by the zod 4 upgrade

`import { z } from "zod"` became `import * as z from "zod"` in `app/api/ask/route.ts`, `app/api/contact/route.ts`, `app/api/ingest/route.ts`, `app/api/subscribe/route.ts` and `content/research-metadata.ts`.
Reason: validation scripts load these files through jiti 1.21.7 with `interopDefault: true`, which hands back zod 4's default export, and that object has no `z` member. Result was `Cannot read properties of undefined (reading 'string')` in `validate:publishing`. Next and tsc were never affected. The namespace import is the form the zod 4 docs use and works in all three loaders. No schema was edited.

## Things that look like findings but were decided on purpose

- posthog-js stays at 1.396.6. `npm update posthog-js` moves it to 1.458.4, which would also have cleared dompurify and fflate, but build fails the performance budget: client chunk 387 KB against the 254 KB per-file limit (`scripts/validate-performance.mjs`). Reverted after the first attempt (lockfile restored, re-resolved without posthog). Revisit when posthog trims the bundle or the owner raises the budget.
- Lockfile bumped `dompurify` and `fflate` underneath posthog-js 1.396.6 without touching posthog itself, because its declared ranges permit the patched versions.

## Owner decisions

1. openai 7.x. npm's suggested fix is 7.72.0. It needs node >=22 and this repo declares `>=20.18.0 <25`. I took 6.49.0, which clears the advisory. Moving to 7.x requires raising `engines.node` to `>=22` and confirming the Vercel project's Node version (not checked, Vercel settings are out of scope). Migration sketch: bump `openai` to `^7.72.0`, set `engines.node` to `>=22.0.0 <25`, run typecheck. Both call sites (`lib/ask-answer.ts:133`, `lib/ai.ts:686`) use only `chat.completions.create` and `embeddings.create`.
2. posthog-js budget. Decide whether to raise the 254 KB per-file budget to allow current posthog-js, or keep the pin. Current state is audit-clean either way.
3. `sharp` override. It is now an exact pin of 0.35.6. Decide whether to keep an override at all, since `next` brings its own dependency. Kept to respect the 2026-09-27 handoff note.

## Not verified

- Whether posthog-js 1.396.6 internally calls DOMPurify or fflate on any path our init config enables. Both are patched regardless.
- Runtime behaviour on Vercel. Local build and the rendered-route validators passed; no preview deployment was made.
- The Vercel project Node.js version.
