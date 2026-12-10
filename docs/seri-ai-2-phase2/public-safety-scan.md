# Public-safety scan, SERI.AI 2.0 Phase II (security lane)

Scanner: `scripts/scan-public-safety.mjs`, run as `npm run scan:public-safety`. It walks `.ts .tsx .md .mdx .json .txt` outside `node_modules`, `.next`, `.git`, skips `PUBLIC_RELEASE_SAFETY_REPORT*` and `CONSOLIDATION_AUDIT*`, and flags lines matching six lexical patterns (internal/proprietary/confidential/private + noun, fake data, invented testimonial and similar) unless the line also contains a guardrail word.
Result on this branch (after dependency work): exit 1, five matches in three files. Same five as the baseline in `docs/seri-ai-2-review.md`. None come from files this lane changed. All three files carry the same matching lines on `main`, so they are inherited, not introduced by PR #20.

## The five matches

| # | File:line | Matching phrase (one line) | Pattern | Classification | Reasoning |
|---|---|---|---|---|---|
| 1 | `CLAUDE_HANDOFF.md:1184` | "the current employer's internal platform name and its" | internal platform | FALSE POSITIVE | Governance rule saying that name and its figures "stay out". Denying sense. Names no system |
| 2 | `CLAUDE_HANDOFF.md:1211` | "internal system names and unpublished" | internal system | FALSE POSITIVE | Same ruling, "remain prohibited". Denying sense. Names no system |
| 3 | `CLAUDE_HANDOFF.md:1212` | "the current employer's internal platform name and its" | internal platform | FALSE POSITIVE | Continuation of the same sentence, "are still out". Denying sense. Names no system |
| 4 | `lib/ai.ts:558` | "The record does not establish private implementation details, adoption, or outcomes." | private implementation | FALSE POSITIVE | Ask boundary copy. Sentence before it says "Employer work is not published here". Refusing sense |
| 5 | `SECOND_BRAIN.md:3` | line 3 names the owner and repo of the retired file's private successor | private-repo naming | FLAG FOR REVIEW | Not an employer system, metric, credential or customer, so not an exposure by the stated test. The retired stub, tracked in a public repo, still advertises the name of a repo that is not public |

Notes per match:

- Matches 1 to 3 are not visitor-facing. They are in the agent handoff file, in the ruling that also records the owner's 2026-08-30 decision to publish employer names. Nothing in those lines names the employer platform or gives a figure.
- Match 4 is visitor-facing (Ask context string). It states a limit, so it is the behaviour the safety rules want. No edit proposed.
- Match 5: `SECOND_BRAIN.md` was retired to a stub in `0d072be`. The repo name is Ravi's personal account and not employer-confidential, and the account name is already public. The open question is whether Ravi wants a private repo name advertised. No edit applied. If he does not, the exact replacement for line 3 would be: `**Canonical location:** a private repository, no longer tracked here.` That change would also break nothing in the scanner, since "private repository" followed by no guardrail word would still match, so a reword to avoid the phrase is needed too: `**Canonical location:** held privately, outside this repository.` Ravi approves public-safety exceptions; I made no edit.

Why the scanner exits 1 permanently: it has no allowlist for these lines and its guardrail regex does not cover them ("stay out", "remain prohibited", "still out", "does not establish"). A lane that owns the scanner could add those, but widening a guardrail regex to make a scan pass is the kind of change that should be an owner decision. Not changed.

## Secret scan

| Scope | Method | Result |
|---|---|---|
| Diff `main..HEAD` (41 files, 18 commits, includes PR #20 and this lane) | Added lines, `-U0`, excluding the lockfile, against the credential regex set below | 0 matches |
| Full tracked tree (excluding `package-lock.json`) | Same regex set, `git ls-files` | 0 matches |
| `package-lock.json` | Same regex set | 0 matches (integrity hashes only) |
| Tracked env-like files | `git ls-files` filter on `.env`, key, pem, credentials, secret | Only `.env.example`. All key and token fields are empty except `ADMIN_TOKEN`, which is a placeholder string. `.env.local` is ignored |
| Code reading secrets | grep of `process.env.*(KEY|SECRET|TOKEN|PASSWORD)` | Reads only. Admin proxy (`proxy.ts:12`) returns 401 when `ADMIN_TOKEN` is unset, so it fails closed |

Regex set: AWS access key ids, GitHub tokens (`ghp_`, `github_pat_` and kin), Anthropic and OpenAI style `sk-` keys, Slack tokens, JWT triples, PEM private key headers, Google API keys, Vercel and Supabase token prefixes, PostHog `phc_` keys, credentialed DB URLs, and quoted 20+ character values assigned to key, secret, token, password or service-role names.
No credential found. Git history before `main` and untracked files were not scanned.
