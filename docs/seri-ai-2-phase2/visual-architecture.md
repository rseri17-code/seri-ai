# SERI.AI 2.0 Phase II: site-wide visual architecture

Base `b7a2ae1` (PR #20 head), branch `claude/seri-ai-2-p2-design`. No edits to `app/`, `components/`, `content/`, validators or pins. Prototypes are PROPOSALS rendered outside the app.

## Method and limits

- Built the real site (`npm run build` passed all gates), served it at 127.0.0.1:3107, and drove system Google Chrome 158 through `playwright-core` (installed outside the repo). Routes captured at 1440x900 and 390x844 with reduced motion: `/`, `/ideas`, `/ideas/oi-room-001-control-comparison`, `/search`, `/work`, `/projects`, `/investigation-room`, `/framework`, `/library`, `/background`, plus the mobile menu open. Screenshots and `measure.json` are in `/home/claude/evidence/design/current/` (not committed).
- Verified in a browser: computed font sizes, widths, overflow, tap-target boxes, fonts loaded, solid-color contrast.
- Not verified: contrast of text over translucent surfaces (`bg-white/[0.04]`, `bg-black/20`). My first pass treated alpha as opaque, which gives false failures (for example 1.48:1). Those pairs are excluded below. Keyboard behavior is read from code, not exercised in a browser. `/projects/[slug]`, `/patterns`, `/wiki`, `/ask` visuals were not captured. Line lengths in characters are estimates (width / 0.5em); pixel widths are measured.

## Current-state measurements

| Dimension | Engineering surfaces (dark/mint) | Ideas (paper/teal) |
| --- | --- | --- |
| Surface | `#080A0F` page, `#11151E` panel, white 4-12% overlays | `#F5F3EE` paper inside `.editorial-surface` |
| Accent | mint `#5FF2B5`, signal blue `#73A7FF`, amber `#F3C969` | teal `#287C73`, link `#1E675F` |
| Type | Inter only (plus `ui-monospace` in a few places), all headings weight 600 | Source Serif 4 headings, Inter body, IBM Plex Mono metadata |
| H1 at 1440 | 50.4 (home), 48 (ops room), 36 (work, projects, framework, library, background, search) | 72 |
| H1 at 390 | 32 (home), 30 (others) | 36 |
| H2 sizes in use | 24, 30, 36 (and 18/20 on card-titles-as-H2 in `/work`) | 32 |
| Body | 16/28 and 18/32; 14/24 in cards | 19/31 index, 19/33 article |
| Reading width | 672 px (home, background), 768 (ops room, framework), 896 px (`/work`) | 695 to 768 px, about 65 to 75 characters |
| Page measure | header and body `max-w-7xl`, text starts at x=112 | `75rem` shell with 4rem padding, text starts at x=184 |
| Fonts requested | 1 family | 3 editorial families plus the global Inter |

## Findings

Severity: high = blocks comprehension or access, medium = visible inconsistency or navigation failure, low = polish.

| # | Surface | Issue | Evidence | Severity |
| --- | --- | --- | --- | --- |
| 1 | Home hero | Secondary CTA "Explore the body of work" is invisible: class `text-ink` (`#080A0F`) on the `#080A0F` page, contrast 1.00:1. Only the border shows. | `app/page.tsx` CTA class; computed color pair rgb(8,10,15) on rgb(8,10,15); screenshot `home-d-fold.png` shows an empty bordered box | high |
| 2 | Navigation / Ideas | `/ideas`, the flagship editorial index, has no inbound link from nav, footer, library or home. "Writing" points to `/library`. Only the sitemap, Ask artifacts and per-article links reach it. | grep of `app/`, `components/`, `content/` finds `/ideas` only in sitemap, graph JSON, `lib/ai.ts` | high |
| 3 | Navigation | On `/ideas` no nav item is active (`isActive` uses `startsWith("/library")`). The index kicker says "Library" while "Library" is a different page (63 assets). Two names, two surfaces, one nav slot. | `components/header.tsx` lines 18-28; `/ideas` and `/library` screenshots | medium |
| 4 | Ideas vs rest | Hard seam: dark gradient header sits on a paper page; text edge jumps from x=112 to x=184; hero type jumps from Inter 36 to Source Serif 72; footer returns to dark. | `ideas-d-fold.png`, `measure.json` | medium |
| 5 | All engineering surfaces | H1 size varies 36/48/50/72 with no scale. H2 uses five sizes. Hierarchy comes from color and size ad hoc. | measured heading lists above | medium |
| 6 | `/library` | Heading order jumps H1 to H3 for the first 13 cards (no H2). | `measure.json` heads for `/library` | medium |
| 7 | `/work` | 896 px prose measure, about 95 to 110 characters at 16 px. Too long for the dense proof text. | measured `w:896` | medium |
| 8 | Footer, library, search, article | Tap targets under 44 px: footer links 24 px high, "Primary asset" 24, search Ask/Source buttons 34, Ideas index title links 38, framework inline links 17. Site validators set the 44 px bar for primary controls; the footer is explicitly `min-h-[24px]`. | `measure.json` smallSample | medium |
| 9 | `/search` at 390 | 78 px horizontal overflow: six `<select>` elements extend to x=468. | `ovf.mjs` probe; `overflowX` 78 | high |
| 10 | Small text | Slate-500 `#64748B` on `#080A0F` is 4.16:1 at 12 px (home caption, background x10, ops room). Below 4.5. Text on `bg-black/20` is about 4.4:1 (composite estimate, unverified). | solid-color pair in measure.json | medium |
| 11 | Mobile menu | `aria-expanded`, `aria-controls` and close-on-navigate exist. No Escape handling and no focus return in the code. Menu pushes content down rather than overlaying; a long page keeps scrolling behind it. | `components/header.tsx`; `home-m-menu-open.png` | low |
| 12 | Discovery | The index has no search, no classification filter and no series display. Eight classifications exist among 13 entries and render only as text labels. Research metadata (series, kind, figures) renders only when present and no live entry shows it. | `/ideas` rendered list; `app/ideas/page.tsx` | medium |
| 13 | Home | Hero portrait, 30-second map and Operations Room preview are three separate dark-card idioms (framed photo, boxed map tiles, bordered panel). The map is the most important diagram and is built from nested text boxes with `↓`/`↔` glyphs. | `home-d-full.png`, `components/home-orientation.tsx` | low |
| 14 | Home mobile | Page is 13,569 px tall at 390 (about 16 screens), mostly the signature-thesis prose with eight paragraphs at 18/36. | `docH` | low |
| 15 | Ops room | First screen is a dense tool; 12 px mono labels at `slate-500`. Fine for an instrument, but it shares no chrome with the rest of the site. | `investigation-room-d-fold.png` | low |

## Proposed architecture

### Principle

The site has two jobs: reading (publication, profile, architecture) and operating (replays, Ask, search). Reading surfaces take the paper system. Operating surfaces keep dark instrument styling, framed by the shared shell. This keeps dark component assumptions (documented in `app/editorial-tokens.css` contract) out of the new palette instead of recoloring them.

### Shared (new, in `app/editorial-tokens.css` promoted to a site-level file)

| Layer | Contents |
| --- | --- |
| Color tokens | paper, ink (graphite), teal, link, muted, rule, control, as defined today. No new hues. |
| Type tokens | `--heading` Source Serif 4, `--body` Inter, `--mono` IBM Plex Mono; scoped family aliases kept so the global Inter rule cannot leak |
| Scale | H1 `clamp(2.25rem, 5.4vw, 4.25rem)`; H2 `clamp(1.625rem, 3vw, 2.375rem)`; H3 `clamp(1.25rem, 2vw, 1.75rem)`; body 16/1.6, lead 17-19/1.7; mono meta 13 |
| Measure | shell 75rem, gutter `clamp(1.25rem, 5vw, 4rem)`, prose max 62-68ch, never wider than 768 px |
| Components | Header, Footer, MobileMenu (details-based, 44 px), Kicker, Meta line, RuleList (the 2 px ink top rule plus 1 px row rules), Button primary/secondary, TextLink, Figure with text alternative, Frame (graphite header band) |
| Interaction | focus ring 2 px teal, offset 3; no transitions on layout; no motion |

### Surface-specific (stays)

| Surface | Stays |
| --- | --- |
| Operations Room, SreReferenceRun, Batch proof, Ask chat, framework map, simulator | Dark panel, mint/signal/amber semantic colors, their internal layout and state styling. They get a Frame wrapper only. |
| Ideas article | Article template, contents rail, figures, byline (already paper). Adopts shared header/footer. |
| Library, Search | Card grid and facet controls restyled with shared RuleList and controls; data and filters unchanged. |

### Migration order

1. Fix defects with no design opinion: finding 1 (CTA color), 9 (search overflow), 6 (library heading order). One class change each.
2. Navigation: make Writing resolve to `/ideas` (or add it beside Library); fix active state. Owner decision.
3. Shared shell: paper header/footer on every route behind one CSS variable set; instruments keep dark body.
4. Reading surfaces one per PR, lowest risk first: `/background`, `/ideas` seam removal, `/work`, `/library`, `/search`, `/framework` text sections, then home.
5. Instrument frames last, with the interaction contract below as the test list.

### Rollback

Each step is class- or token-level and ships per route. Keep the existing dark tokens in `globals.css` until step 5 completes. A route-level wrapper class (`.surface-paper`, `.surface-instrument`) is the only switch; reverting a PR restores the previous wrapper. No content, route or validator pin moves, so rollback needs no data migration.

## Interaction contract: behaviors any restyle must keep

Verified from source; not exercised in a browser unless stated.

### Header and mobile menu (`components/header.tsx`)

- Nav: five items (Work, Framework, Writing, About, Contact) plus Ask (`aria-label="Ask the public record"`, href `/ask`). About is `/background`. Frozen.
- Desktop nav `aria-label="Primary navigation"`; `aria-current="page"` on the active item.
- Menu button toggles `aria-expanded`, `aria-controls="mobile-navigation"`, label switches Open/Close navigation menu; closes on route change. Target at least 44 px. Keyboard: native button (Enter/Space). No Escape or focus trap exists today; adding Escape is allowed, removing nothing.

### Operations Room preview, homepage (`components/operations-room-preview.tsx`)

- Ten steps (Question, Degradation, Path, Evidence, Hypothesis, Contradiction, Unknown, Confidence, Gates, Decision), "Step n of 10".
- `role="tablist"` labelled "Investigation stages"; tabs with `aria-selected`, `aria-controls="ops-panel"`, roving `tabIndex` (0 active, -1 others).
- Keys: Arrow Right/Down next, Arrow Left/Up previous, Home first, End last; focus moves with selection; `preventDefault` on those keys.
- Panel `role="tabpanel"`, `aria-labelledby` the active tab, `tabIndex=0`.
- Previous disabled at step 1, Next disabled at step 10, both 44 px high.
- Active tab scrolls into the rail's view; smooth unless `prefers-reduced-motion`.
- Step kinds are conveyed by label text (Confirmed fact, Check before recommend, A person decides), not color alone.

### Investigation room run (`components/sre-reference-run.tsx`, `/investigation-room`)

- Controls group `aria-label="Reference run controls"`: Play/Pause toggle, Step, Reset; each at least 44 px (`min-h-11`).
- Play advances one event per 900 ms and stops at the last event. Step is disabled while playing or at the end. Reset clears index, playing and decision.
- Status text READY / RUNNING / PAUSED in `aria-live="polite"`; event list `aria-live="polite"`; counter "event n/14".
- Event stream disclosure (`<details>`, "Step-by-step event stream") lists all events without running the replay.
- Evaluation gate shows BLOCKED or REVIEWABLE as text; confidence bar width transition is `motion-reduce:transition-none`.
- Operator decision fieldset is disabled until the run reaches the decision point; Approve / Reject / Escalate use `aria-pressed`. Operational Memory text changes only after a decision. No action executes automatically; keep that copy.
- Anchors: `#operations-room` (hero CTA "Start the replay"), Ask prompt link.

### Batch Intelligence proof (`components/batch-intelligence-proof.tsx`, `/framework#batch-intelligence`)

- Section `id="batch-intelligence"`, `scroll-mt-40` so the sticky header does not cover it; inbound link from the home map.
- Ordered six-step chain, ordered edge list, and two labelled blocks: GROUNDED RCA and EXPLICIT UNKNOWN (text plus icon, not color only).
- Research boundary aside with external DOI link (`target=_blank`, `rel=noreferrer`, 44 px).
- Synthetic, no employer data wording stays.

### Ask (`components/chat.tsx`, `/ask`)

- Message log `role="log"`, `aria-live="polite"`, `aria-relevant="additions"`, `aria-busy` while loading.
- Input has `aria-label`, Enter submits, input and Send (`aria-label="Send message"`) disabled while loading.
- 15 s abort timeout on `POST /api/ask`; session persisted in `localStorage` per mode and restored; "New conversation" clears it and removes `?prompt=`.
- `?prompt=` auto-submits once. Follow-up questions are a labelled group. Responses show sources and answer/retrieval mode; disclosure of how the answer was produced must remain visible.
- Dock variant stays in code (validators require it); the floating pill stays unmounted.

## Prototypes and checks

| File | Notes |
| --- | --- |
| `prototypes/homepage.html` | Frozen H1 and both primary CTAs verbatim. Adds a typographic byline instead of the portrait, one SVG (store, loop, batch demo, ten-layer filing) with text alternative, an Operations Room placement frame, selected work and ideas as rule lists. |
| `prototypes/research-discovery.html` | Live `/ideas` H1; search form, classification chips with real counts, chronological list, series specimen, outbound-links diagram with text alternative. |
| `prototype-contrast.md` | Every text pair, all pass. |

Rendered at 1440x900 and 390x844 in Chrome: no horizontal overflow, no external requests, fonts loaded from `../../../public/fonts/editorial/` by relative path, mobile tap targets at least 44 px (inline caption link exempt), no animation or transition rules. Screenshots in `/home/claude/evidence/design/proto/`.

Diagram sources: store, loop, "reads from / writes back", Batch Intelligence as the public demo of the store, and the ten layers as filing labels come from `components/home-orientation.tsx` and `components/framework-architecture-map.tsx`. Loop steps follow its text (evidence, working theory, checks before a recommendation, stop for a person, write back). Outbound-link diagram follows the links on `/ideas/oi-room-001-control-comparison`.

## Owner decisions

1. Fix the invisible secondary CTA style (finding 1). Label is frozen; the class is not, but it is in `app/page.tsx`.
2. Where does "Writing" point: `/ideas`, `/library`, or both, and what is each called.
3. Reading surfaces on paper with dark instrument frames (recommended), or keep dark site-wide and export the editorial tokens only.
4. Hero portrait: prototype omits it. Keep, move, or drop.
5. Em dashes in hero kicker, lead and aside copy: prototype uses colons and commas. Pins in `scripts/validate-ruled-copy.mjs` would need repointing in the same commit.
6. Closing "Start a conversation" button is a third primary-styled action on the homepage; confirm it is outside the "exactly two primary actions" rule.
7. Discovery proposals: search box and `?classification=` param on `/ideas`, series line, and "13 published entries" count (data-derived, copy is a PROPOSAL).
