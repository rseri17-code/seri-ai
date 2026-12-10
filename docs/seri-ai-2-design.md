# Editorial design contract

The first application is the Ideas index and existing article pages. The editorial wrapper owns its colors and typography. The site navigation and product surfaces continue to use their existing tokens. This scope keeps dark component assumptions in the Operations Room, framework, simulator and Ask Ravi out of the new palette.

## Color

Ratios use WCAG relative luminance against off-white `#F5F3EE`.

| Role | Token | Color | Ratio | Application |
| --- | --- | --- | --- | --- |
| Text | `--editorial-ink` | `#191B1D` | 15.58:1 | Headings and primary body text |
| Secondary text | `--editorial-muted` | `#565B58` | 6.24:1 | Dates, reading time and annotations |
| Link | `--editorial-link` | `#1E675F` | 5.99:1 | Normal-size text links, with underline when inline |
| Accent | `--editorial-teal` | `#287C73` | 4.49:1 | Focus outline on paper, figure strokes and large type |
| Control boundary | `--editorial-control` | `#898D86` | 3.05:1 | Boundary on paper when required to identify a control |
| Rule | `--editorial-rule` | `#D2D1C8` | 1.38:1 | Decorative separators |

The proposed petrol teal falls below 4.5:1 for normal text on paper. Use the link token for small text and legibility-critical figure labels. Pair link color with underlining. Place focus outlines clear of the control boundary with at least 2 px of offset.

## Typography and layout

- Use `--editorial-heading` for headings. Source Serif 4 regular to semibold carries the editorial hierarchy at responsive sizes.
- Use `--editorial-body` for reading and navigation within the editorial surface. Aim for approximately 65 characters per line in prose, 1.6 line spacing and 16 px minimum body text.
- Use `--editorial-mono` for article identifiers, dates and figure annotations. IBM Plex Mono ships at weight 400. Set metadata to at least 12 px and allow it to wrap or stack.
- Let long titles wrap naturally, keep article body in a readable column, and stack the contents and related research at narrow sizes.
- Use paper, rules and spacing to compose the index and article template. Use plain SVG strokes and text for figures, with a nearby caption or text alternative.

## Font delivery

Import `app/editorial-tokens.css` from the Ideas layout and apply the `.editorial-surface` wrapper. The three same-origin Latin WOFF2 files come from Google Fonts. Their respective SIL Open Font License notices are in `public/fonts/editorial`.

| Family | Style | WOFF2 bytes |
| --- | --- | ---: |
| Source Serif 4 | Upright, variable 400–700 | 50,936 |
| Inter | Upright, variable 400–700 | 48,368 |
| IBM Plex Mono | Upright, 400 | 14,648 |
| Total | | 113,952 |

Font names in CSS are scoped aliases so the existing global Inter declaration cannot trigger the editorial font on other routes. CSS loads each font on use with `font-display: swap`. System fallbacks cover characters outside the delivered subset. Use the editorial route for the browser follow-up: verify the fonts load, measure the cold-cache transfer, confirm titles and controls fit at 320 px and check for layout shift against the baseline. The byte inventory measures the assets directly.
