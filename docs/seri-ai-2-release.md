# SERI.AI 2.0 release engineering

The baseline is `0d072be` from `origin/main`. Chromium captures use the existing Ideas catalog and the published `/ideas/causal-graphs-earned-through-investigation` route against an isolated Next.js 16.3.6 production server. Desktop is 1440 × 900 and mobile is 390 × 844. Captures and logs are stored outside the repository in `/workspace/seri-ai-evidence`.

## Baseline receipts

| Check | Result |
| --- | --- |
| `npm test` and `npm run build` | Both stopped at existing homepage copy pins in `validate:content`. Standalone ruled-copy and coherence validators also surfaced older thesis wording. |
| `next build --webpack` | Independent Reviewer compiled and served the baseline. |
| `validate:rendered` against the compiled baseline | Failed on five pre-existing homepage pins from before the published thesis revision. |
| `validate:performance` against the compiled baseline | Passed static asset and prerendered HTML budgets. |
| Chromium route captures | HTTP 200 and zero horizontal overflow across both routes and both viewports. |
| Connector preview access | Vercel project searches for the project and repository returned zero results in the personal scope and the available team scope. |

## Integrated browser receipts

The captured Ideas catalog and published article returned HTTP 200 at both widths with zero horizontal overflow. The baseline and candidate captures used separate webpack production builds. A second baseline capture uses the default Turbopack build.

The candidate requests all three same-origin font files, totaling 113,952 encoded bytes across Source Serif 4, Inter, and IBM Plex Mono. The baseline requests no WOFF2 files on the sampled routes. Fresh-context transfer sizes include Next.js prefetch and image requests. The four single-run samples vary by route and width, so the build-budget measurements are the reproducible comparison. The browser recorded aborted requests to the Ask page during prefetch in both builds.

| Artifact | Files |
| --- | --- |
| Full-page desktop and mobile before captures | `before-{ideas,article}-{desktop,mobile}.png` |
| Full-page desktop and mobile after captures | `after-{ideas,article}-{desktop,mobile}.png` |
| Ideas first viewport comparisons | `ideas-desktop-comparison.png`, `ideas-mobile-comparison.png` |
| Browser measurements | `before-capture.json`, `after-capture.json` |

## Build and preview evidence

The default compiler succeeded on the original code in an isolated worktree with physical dependencies. A symlink outside the worktree root failed Turbopack project resolution. The original default compilation receipt is `release-baseline-turbopack.log`. Its static output totaled 1,133,801 bytes with a largest file of 229,156 bytes. The two Ideas HTML documents were 51,292 and 51,982 bytes.

GitHub deployment records establish the existing Vercel Git integration. The integration can create a branch Preview after the repository gates pass. Vercel project access from the current connector scope was unavailable in the project queries. The orchestrator owns the branch push, PR and Preview verification.
