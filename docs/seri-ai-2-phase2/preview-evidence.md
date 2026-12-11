# SERI.AI 2.0 Phase II: Preview evidence

Tested commit: `b7a2ae1bf8c57c40582137ed3a40bba63746bc4b` (PR #20 head, branch `codex/seri-ai-2`).

## Verdict: NOT VERIFIED (route evidence not collected)

A Vercel Preview for the exact commit exists per GitHub. Its routes were not fetched and its project protection mode was not read, because the Vercel connector call that lists projects raised a permission request nobody answered. Per the stop rule, no further Vercel calls were made after that. Protection was not touched.

## What was established

| Item | Value | Source |
| --- | --- | --- |
| Vercel team in scope | `Seriz`, slug `seriz1` | `list_teams` (succeeded, one team) |
| GitHub deployment id | 8436053949 | `gh api repos/rseri17-code/seri-ai/deployments?sha=b7a2ae1...` |
| Deployment ref and sha | both equal the tested commit | same |
| Environment | Preview (not production) | same |
| Created | 2026-12-10T09:08:00Z | same |
| Latest status | success, "Deployment has completed" | deployments/8436053949/statuses |
| Preview host | `seri-ceba62mwz-seriz1.vercel.app` | status `environment_url` |
| Commit status | `Vercel` = success | commits/b7a2ae1.../status |
| Check runs | `Vercel Preview Comments` completed, success | commits/b7a2ae1.../check-runs |

The sha match is on the GitHub side (deployment `sha` and `ref` both equal the full commit). It was not cross-checked against Vercel's own `gitSource.sha` or `meta.githubCommitSha`.

## What was not established

| Item | Status | Reason |
| --- | --- | --- |
| Vercel project id and name | not read | `list_projects` permission request unanswered |
| Protection mode | not read | `get_project` not called, same stop |
| Vercel deployment id, state, target, meta sha | not read | `list_deployments` and `get_deployment` not called |
| Routes `/`, `/ideas`, the article, `/ask`, RSS, `/sitemap.xml`, `/llms.txt`, `/robots.txt`, reserved slug 404 | not fetched | `web_fetch_vercel_url` creates a share link on a protected deployment, which needs approval |
| Canonical, noindex, CSP and security headers on preview | not collected | same |
| Reserved title and slug absent from RSS, sitemap, llms.txt | not checked on preview | same |
| Runtime errors and build log state | not read | same |

Reserved item to check (from `docs/research-series-reservations.json`): id `ai-001`, title "The Architecture of Understanding", status reserved. The slug is not stored in that file, so derive it from the repo's slug function before the 404 check.

Headers expected from `vercel.json`: nosniff, strict-origin-when-cross-origin referrer policy, restrictive permissions policy, X-Frame-Options DENY, and a CSP with `default-src 'self'` and `frame-ancestors 'none'`. These are config expectations, not observed.

## Minimal owner step to close this

Either approve the read-only Vercel calls in the session (`list_projects` in team `seriz1`, then `get_project`, `get_deployment` for `seri-ceba62mwz-seriz1.vercel.app`, `web_fetch_vercel_url` per route), or open the deployment in the dashboard (team `seriz1`, the project connected to `rseri17-code/seri-ai`, Deployments, filter branch `codex/seri-ai-2`) and confirm the commit shown is `b7a2ae1`. Do not disable Deployment Protection.

## Validation harness

`scripts/release/run-validation-matrix.sh <output-dir>` (see the header comment in the script). It refuses a dirty tree, records commit, branch, node and npm versions, runs every gate with its own log and exit code, and writes `receipt-<sha>.json` under `<output-dir>/<sha>/`. Exit is non-zero if any gate fails. Gate list: `npm ls --all`, `npm audit --json` (the only step that contacts the registry), `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, then the package.json scripts matching rendered, performance, a11y, security, publishing, discovery, routes, links, deployment, `scan:public-safety` and `audit:security`.

Note: `validate:rendered` and `validate:performance` may require a built `.next` and are run after `npm run build` in the same tree.

### Dry run

Run once on commit `c026742` (harness plus this doc; code identical to `b7a2ae1`), after `npm ci` (outside the harness). Node and npm as recorded in the receipt. Receipt: `/home/claude/evidence/release/matrix/<sha>/receipt-<sha>.json`, per-gate logs beside it. Baseline logs were idle (not being written) when this ran. A dirty tree was also tested and refused with exit 66.

| Gate | Exit | Seconds |
| --- | --- | --- |
| npm ls --all | 0 | 1 |
| npm audit --json | 1 | 2 |
| npm test | 0 | 21 |
| npm run lint | 0 | 20 |
| typecheck | 0 | 9 |
| npm run build | 0 | 85 |
| validate: deployment, security, routes, rendered, publishing, discovery, a11y, performance, links | 0 each | under 2 each |
| scan:public-safety | 1 | 0 |
| audit:security | 1 | 7 |

Verdict FAIL, three gates.

- Audit: 16 vulnerabilities (9 moderate, 5 high, 2 critical), identical counts to `/home/claude/evidence/audit-baseline.json`. Includes zod and openai (zod high, fix is a breaking bump). `npm audit` and `audit:security` are the same finding counted twice.
- scan:public-safety: 5 hits, in `CLAUDE_HANDOFF.md` (lines 1184, 1211, 1212, prose restating the rule), `SECOND_BRAIN.md:3`, and `lib/ai.ts:558`. Not triaged here and not compared against baseline; they look like rule-text matches, not leaked employer data, but that is unconfirmed. Owner or Agent 7b to triage.

