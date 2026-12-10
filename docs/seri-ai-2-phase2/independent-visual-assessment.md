# SERI.AI 2.0 Phase II: independent visual and architectural assessment

Reviewer: Agent 6. Did not build any of this. Base: integrated commit `7f2ca9f` (PR #20 head `b7a2ae1` plus five lanes). No application code changed.

## Method

- Drove system Google Chrome 158 through `playwright-core` against the served integrated build (`next start`, 127.0.0.1:3100). 12 routes at 1440x900 and 390x844, fold and full page, reduced motion on. Every fold screenshot was opened and looked at; full pages were looked at for `/`, the article, and the mobile article.
- Both prototypes opened from `file://` at both widths. The synthetic fixture render (`/home/claude/evidence/editorial/fixture.html`) was looked at on desktop and measured on mobile.
- Exercised: Tab order and focus rings on `/` and the article, mobile menu with Enter and Escape, Operations Room Play, Pause, Step, Reset, full run, Approve, Ask question, Search queries.
- For claim 6 I built `b7a2ae1` outside every worktree (`/tmp/base`, port 3200) and compared. That build and server were removed afterwards.
- Evidence: `/home/claude/evidence/review2/` (PNGs, `measure.json`, `deep.json`, `article-base.txt`, `article-integ.txt`, scripts). Not committed.

Side effect to disclose: my claim-5 probes requested unknown `/ideas/<slug>` paths on the served build. `next start` wrote 404 stub files for them under `/home/claude/wt/integ/.next/server/route-cache/APP_PAGE/.../ideas/` (`synthetic-fixture-render-check.*`, `_template.*`, `research.*`, `research-template.*`). They return 404 and contain no sentinel text, but the slug string is in their file names, so `validate:fixture-absent` run against that `.next` will fail on the path check. Delete those stubs, or rebuild, before trusting that gate there. I did not touch them. See finding P2-6.

## Scores (0 to 10)

| Dimension | Score | One-line basis |
| --- | ---: | --- |
| Typography | 6.8 | Ideas 8.0, engineering 5.8 |
| Visual hierarchy | 6.3 | Strong H1s, weak mid-page, one invisible CTA |
| Whitespace and rhythm | 6.4 | Ideas 8.0, engineering 5.8 |
| Navigation and wayfinding | 4.6 | Flagship destination is an orphan |
| Mobile readability | 7.0 | One real overflow, small targets |
| Diagram quality | 6.5 | Template figures 8, live figure 6, home map 5 |
| Intellectual positioning | 7.2 | Person and thesis clear, platform identity absent |
| Editorial and engineering consistency | 4.3 | Two sites sharing a header |

**Typography, 6.8.** `ideas-d-fold.png` and the article fold are the best type on the site: Source Serif 4 headings at 72px (36 on mobile), 19px Inter body on a 31 to 33 px line, mono metadata, line length about 65 to 75 characters. The engineering surfaces (`work-d-fold.png`, `framework-d-fold.png`, `library-d-fold.png`) are Inter only, every heading weight 600, H1 at 36 with no scale beneath it; H1 sizes measured across the site are 36, 48, 50.4 and 72 (`measure.json`). It reads clean and competent, but nothing distinguishes a heading from a stat label except size and mint color. Ask status tiles break words mid-token ("pendin g", `ask-d-fold.png`). The 12px slate labels on dark are low contrast (reported 4.16:1; I did not re-measure).

**Visual hierarchy, 6.3.** The home hero works: eyebrow, H1, lede, quote, one clear mint CTA, identity card (`home-d-fold.png`). It is damaged by the second CTA, which renders as an empty bordered box. Below the hero, `home-d-full.png` is a long stack of equal-weight dark cards (map, start-here, thesis prose, ops preview, three bodies of work, ideas); nothing says which section matters most. `/framework` and `/work` open with a card-inside-card pattern that spends the first screen on framing. `/investigation-room` has the best hierarchy of the engineering pages because it is a tool with one primary action.

**Whitespace and rhythm, 6.4.** Ideas has a real vertical rhythm: 2px ink rule, row rules, 80px gaps (`ideas-d-fold.png`). Engineering pages are dense and nested. `/contact` insets its card grid to x=144 while the heading sits at x=112 (`contact-d-fold.png`), so the page has two left edges. Home is 8,367px tall at desktop and 13,569px at 390 (about 16 screens, `home-m-full.png`), most of it the signature-thesis prose.

**Navigation and wayfinding, 4.6.** Header is consistent and the active state works on Work, Framework, Writing, About, Contact. But `/ideas`, the flagship editorial surface, has zero inbound links from any of 12 routes (`deep.json` `ideasLinks`), no active item, and the article has no link back to its own index (also zero). "Writing" goes to `/library`, titled "Public assets", while the essay index is titled "Library" in its kicker. Mobile menu does not close on Escape (tested: `aria-expanded` stays true). Skip link and focus rings are present and visible (2px mint on dark, 2px teal on paper; `kb-home-focus-7.png`, `kb-article-focus.png`). Tab order on the article is nav, contents, ask links, related, next, footer, which is reading order.

**Mobile readability, 7.0.** The article at 390 is genuinely good (`ideas_causal-graphs-earned-through-investigation-m-full.png`): 36px serif H1, 17 to 19px body, figure scales, no overflow. Operations Room and home fold are fine. `/search` overflows by 78px (468 vs 390). On the article the contents list lands below the body on mobile, so a reader cannot jump from the top. Sub-44px targets remain on every route (4 to 29 per page by my count of anchors, buttons and selects with either dimension under 44; many are inline text links).

**Diagram quality, 6.5.** Live causal figure (article, mobile screenshot): four nodes, one dashed relation, one fork. It states the actual argument (one symptom, two competing explanations) and has `<title>` and `<desc>`. It is small and carries a label ("two explanations") that does the work the geometry does not. The template figures in `fixture-desktop.png` are better: typed nodes, typed edges with on-line labels, a dash style per relation, node outline by kind, a text alternative table. They explain relationships rather than decorate, but Figure 1 is a linear chain and the edge labels crowd the arrowheads. The home "30-second map" (`home-d-map-crop.png`) is nested text boxes with one double arrow; about 250 words of prose in boxes, not a diagram. No decorative AI imagery anywhere; the portrait is the only photograph.

**Intellectual positioning, 7.2.** A first-time visitor learns in one screen that this is Ravikanth Seri, AIOps Lead Architect, who builds evidence-grounded AI for enterprise operations, with an honest private/public boundary ("That system stays private. What's on this site is separate work you can inspect"). The thesis (Operational Intelligence) is defined on `/framework` and carried by Work. What is missing: "Architecting Intelligence" appears zero times on `/`, `/ideas`, `/background`, `/framework`, `/library`, so the editorial identity does not exist publicly (consistent with the freeze and the unapproved reservation, but it means nothing here is yet a platform for the next decade, it is a strong professional site with a thesis). The lede uses insider terms (shared store, Context Acquisition Tax, Authorized Misfire) before defining them.

**Editorial and engineering consistency, 4.3.** Different surface, color system, type family, H1 scale, text edge, and tap-target conventions (table below). The shared header is the only common element. The proposed paper header and shared shell would close this; it is not built.

## Claim audit

| # | Claim | Verdict | Evidence |
| --- | --- | --- | --- |
| 1 | Hero CTA "Explore the body of work" unreadable | CONFIRMED | Computed color `rgb(8,10,15)` on body `rgb(8,10,15)`, background transparent: contrast 1.00:1. Class `text-ink` at `app/page.tsx:129`. `home-d-fold.png`, `home-m-fold.png` show an empty bordered box. Keyboard focus lands on it and announces the label, but sighted users see nothing. |
| 2 | `/ideas` has no inbound link; no nav item active | CONFIRMED, and worse | Links with href exactly `/ideas` (or with `?`/`#`): 0 on `/`, `/library`, `/work`, `/background`, `/framework`, `/contact`, `/search`, `/ask`, `/investigation-room`, `/projects`, `/ideas`, and the article. No `aria-current` on `/ideas` or the article. Articles are reachable via 4 links on home and 17 on `/library`, but never the index. Only the sitemap lists `/ideas`. |
| 3 | `/search` overflows at 390 | CONFIRMED | `scrollWidth 468` vs `clientWidth 390`; the offenders are `SELECT` elements ending at x=468. No other route overflows (home rails scroll inside their own containers). |
| 4 | `/ideas` visible seam against dark chrome | CONFIRMED | Dark gradient header over `#F5F3EE` body (`ideas-d-fold.png`); text edge x=112 in header and engineering pages vs x=184 on Ideas; H1 72px Source Serif vs 36px Inter on peer pages. Footer returns to dark (`...-m-full.png`). It is a deliberate paper surface, so "defect" is a judgment; as an experience it reads as two sites. |
| 5 | Fixture slug and sentinel unreachable and absent | CONFIRMED, with a note | `/synthetic-fixture-render-check`, `/ideas/synthetic-fixture-render-check`, `/ideas/_template`, `/ideas/template`, `/ideas/research-template`, `/ideas/synthetic`, `/ideas/research`: all 404. `/rss.xml`, `/sitemap.xml`, `/llms.txt`, `/robots.txt`: 0 matches for sentinel, slug or marker. `/feed.xml` is 404 (RSS path is `/rss.xml`). Recursive scan of `integ/.next`: sentinel 0 files. Search UI: the sentinel query returns "53 results" by fuzzy token overlap (real content containing "synthetic" and "fixture"); the only occurrence of `7f3a9c2e` on the page is the echoed query, identical to a nonsense query that returns 0 results. Note: slug appears in file names of the 404 stubs I caused (see top). |
| 6 | Published article renders identically to PR #20 head | CONFIRMED | Built `b7a2ae1`, fetched both. `article-base.txt` vs `article-integ.txt`: no diff. `main` outerHTML: `cmp` byte-identical. Title, description, canonical and JSON-LD: no diff. Scope: this one article, desktop viewport. |
| 7 | Prototypes satisfy frozen H1, CTA labels, no external requests, no overflow, 44px targets | PARTLY REFUTED | H1 "I build evidence-grounded AI systems for enterprise operations." and both labels verbatim: yes. External requests: 0 non-`file:` (4 local font and document loads). Horizontal overflow: none at 1440 or 390 for both. Targets: two under 44px in `homepage.html`: skip link 26px (visually hidden until focus, arguably exempt) and an inline "Framework" text link 19px at y=2597. `research-discovery.html` passes except the skip link. Also: the homepage prototype pushes the primary CTA to y=873 on a 900px viewport (`proto-homepage-d-fold.png`), lower than the live page (y=645), and drops the portrait. |

## First-reader walkthrough ("I know nothing about Ravikanth, I land on /")

1. First screen (1440): name eyebrow, H1, lede, identity card with title, employer, city, years. Within 5 seconds I know who and what. Good.
2. Lede and quote: "shared store", "Authorized Misfire" are used undefined; the Context Acquisition Tax appears linked later. I understand the posture (agent recommends, person decides) but not the vocabulary yet.
3. CTA row: one clear button; the second is an empty box. I click "Enter the Operations Room" because it is the only one visible.
4. Looking for writing: nav says "Writing", which opens "Public assets for Operational Intelligence" with "Not a blog" and 63 assets. The essays are mixed into a card wall. I never learn there is a calmer essay index at `/ideas`.
5. Looking for who is behind it: About says "Where the thesis comes from" with the same portrait and title; clear. Contact is routing text for recruiters, operators, reviewers; no direct address visible in the first screen.
6. Net: I understand a credible practitioner with a thesis and a bounded public record. I do not see a platform, a series, or a publication identity.

## Keyboard and interaction pass

| Check | Result |
| --- | --- |
| Tab from top, `/` | Skip link, brand, Work, Framework, Writing, About, Contact, Ask, then content. Focus ring 2px mint on every stop. |
| Tab, article | Same header, then contents (6), Ask prompts (3), Operations Room, Next, Beta feedback, footer links. Ring 2px teal `rgb(40,124,115)` on paper, visible. Beta feedback uses box-shadow ring. |
| Mobile menu | Enter opens (`aria-expanded=true`, five links). Escape does not close it. |
| `/investigation-room` Play | Counter 0/14, after 3s 3/14, Pause holds at 3, Step goes to 4, Reset to 0, full run reaches 14/14, gate text REVIEWABLE. Works. |
| Operator decision | Fieldset enabled after the run; Approve sets `aria-pressed`, Operational Memory text becomes "Reviewed approve outcome stored as replay seed." No action executes. `opsroom-decision-d.png`. |
| `/ask` | Typed "What is Operational Intelligence?" + Enter: deterministic answer with definition, source link, trust boundary line. Works. LLM synthesis path not exercised. |
| `/search` | Typing filters live (23 results for "causal graph"). Works. |

## Editorial versus engineering inconsistencies

| Aspect | Ideas editorial | Engineering surfaces |
| --- | --- | --- |
| Surface | Paper `#F5F3EE`, graphite text | Near-black `#080A0F`, translucent panels |
| Accent | Petrol teal `#287C73` | Mint `#5FF2B5`, signal blue, amber |
| Heading font | Source Serif 4, 72 / 36px H1 | Inter 600, 36 to 50.4px H1 (30 on mobile) |
| Body | Inter 19px on 31 to 33px line | Inter 14 to 18px, 14/24 in cards |
| Text left edge | x=184 | x=112 (contact cards x=144) |
| Structure | Ruled lists, no cards | Nested bordered cards |
| Header and footer | Dark, borrowed | Dark, native |
| Active nav | None on `/ideas` and articles | Works |
| Name of the surface | "Library" kicker, "Ideas" title, "Writing" nav to a different page | "Library" = `/library` assets |
| Focus ring | Teal 2px on paper | Mint 2px on dark |
| Tap-target bar | Index title links 38px | 44px on primary controls, 24px footer links |

## What the others missed or underweighted

- Article has no link to its own index, not just the nav (P0-2).
- Mobile menu ignores Escape, confirmed by exercise not just code (P2).
- Template fixture shows stray list bullets on the byline row ("• Published 2000-01-01• Updated ..." in `fixture-desktop.png`). Fix before the template renders a real article.
- RSS contains 3 of 13 articles (batch-intelligence, causal-graphs, oi-room-001); I did not establish whether that is intended.
- Unknown `/ideas/<slug>` requests are cached as 404 files on `next start` (P2-6).
- The homepage prototype regresses fold behavior (primary CTA at the viewport edge).
- Search is OR-matching: a sentinel string yields 53 "results" with no match for it. Noisy, not unsafe.

## Findings

**P0**
1. Hero second CTA renders text-on-same-color (1.00:1). Fix: change `text-ink` to `text-white` at `app/page.tsx:129`; label and href stay frozen.
2. `/ideas` is unreachable by navigation and articles do not link back. Fix: point "Writing" at `/ideas` (or add it beside Library), match `startsWith("/ideas")` for active state, add an "All essays" link on each article. Owner decision D5.

**P1**
3. `/search` overflows 78px at 390. Fix: `w-full min-w-0` on the six selects or a 2-column grid under 640px.
4. Ideas seam: shell, text edge, H1 scale. Fix: a shared shell with one measure and one H1 token set, then migrate surface by surface (visual-architecture order).
5. Three names for one surface (Writing, Library, Ideas). Fix: choose one label and use it in nav, kicker and title.
6. Home is 16 screens on mobile; hierarchy flat. Fix: cut the thesis prose to its pull-quote and link to the written model.
7. Platform identity absent. Fix: owner decides whether "Architecting Intelligence" ships and where; nothing to build until then.

**P2**
1. Mobile menu: add Escape and focus return.
2. Contents on mobile article sits below the body; move to top or make collapsible.
3. Sub-44px targets in footer and inline links (24px footer, 38px index titles).
4. Template: remove stray list bullets in the byline row.
5. Home map is boxed prose; replace with one real diagram or cut text.
6. Set `dynamicParams = false` on `app/ideas/[slug]` so arbitrary slugs do not write cache files (unverified that this flag is not already set; I did not read the file).
7. Ask status tile word-break ("pendin g"); contact card inset x=144 vs 112.
8. RSS item count (3 of 13): confirm intended.

## What I could not assess

- Real iOS Safari and Android rendering, real touch, screen readers, Windows high contrast, forced colors.
- Contrast over translucent surfaces (not computed); the 12px slate figure is from another agent.
- Production Vercel host behavior and headers; I tested local `next start` only.
- The optional LLM path in Ask; only deterministic retrieval was exercised.
- Other 12 articles' rendering parity with `b7a2ae1`; only the causal-graph article was diffed.
- Whether anything unpublished is reachable by routes I did not guess; I tried seven candidates.
- Performance, Lighthouse, print, motion-enabled playback (all captures used reduced motion).
