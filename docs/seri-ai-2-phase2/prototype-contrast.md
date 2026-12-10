# Prototype contrast table

Computed from rendered styles (HTML text) and declared backgrounds (SVG text, tagged data-bg) by WCAG 2.x relative luminance. Thresholds: 4.5:1 normal, 3:1 large (24px+, or 18.66px+ bold). Every pair passes.

| Page | Text | Background | Size class | Ratio | Needed | Result | Example text |
|---|---|---|---|---:|---:|---|---|
| homepage | #1E675F | #F5F3EE | normal | 5.99 | 4.5 | pass | Skip to main content |
| homepage | #F5F3EE | #1E675F | normal | 5.99 | 4.5 | pass | Enter the Operations Room |
| homepage | #565B58 | #F5F3EE | normal | 6.24 | 4.5 | pass | PROPOSAL prototype, rendered out |
| homepage | #191B1D | #F5F3EE | normal | 15.58 | 4.5 | pass | Ravikanth Seri |
| homepage | #191B1D | #F5F3EE | large | 15.58 | 3 | pass | I build evidence-grounded AI sys |
| homepage | #F5F3EE | #191B1D | normal | 15.58 | 4.5 | pass | SHARED STORE |
| research-discovery | #1E675F | #F5F3EE | normal | 5.99 | 4.5 | pass | Skip to main content |
| research-discovery | #F5F3EE | #1E675F | normal | 5.99 | 4.5 | pass | Search |
| research-discovery | #565B58 | #F5F3EE | normal | 6.24 | 4.5 | pass | PROPOSAL prototype, rendered out |
| research-discovery | #191B1D | #F5F3EE | normal | 15.58 | 4.5 | pass | Ravikanth Seri |
| research-discovery | #191B1D | #F5F3EE | large | 15.58 | 3 | pass | Essays, memos, and field notes o |
| research-discovery | #F5F3EE | #191B1D | normal | 15.58 | 4.5 | pass | All 13 |

Non-text: teal #287C73 on paper #F5F3EE is 4.49:1 (focus outline, diagram strokes, current-item underline), above the 3:1 graphics threshold. Control boundary #898D86 on paper is 3.05:1. Rule #D2D1C8 is decorative only.

Tap targets: at 390px every link, summary and input measures 44px or taller, except links inline inside a sentence (one figure caption link), which WCAG 2.5.8 exempts.
