# SERI.AI 2.0 Ideas presentation

The Frontend Architect owns `app/ideas/**` in `codex/seri-ai-2-frontend` based on `0d072be`. The existing index and article URLs are the publication surfaces. The nested layout and CSS scope the paper palette and editorial fonts to those routes. The root landmarks, sticky navigation, footer, and other routes use the existing site chrome.

The baseline uses dark cards on the Ideas index and a dark two-column article view. It already renders attribution, related assets, the reviewer worksheet, version history and Ask prompts from the publishing index. This pass keeps the source order and prose, presents the index as a dated list, and gives the article an editorial reading measure. It adds semantic dates, heading levels, link lists, focus contrast, and target clearance below the sticky header. Existing `#section-N` anchors, worksheet labels, previous and next links, and Ask deep links are retained.

The publishing index stays authoritative for article revisions, authors, relationships and optional research metadata. Future approved research entries can render their stable ID, series number, classification, vector figures with intrinsic dimensions, and a reference list. The reserved flagship article has no route or content in this workstream. Article social metadata takes its dates and author from the index and retains the root social image. The index and article both advertise the existing RSS endpoint.

## Integration

- Apply Design Director commit `8c24caf` or its equivalent for `app/editorial-tokens.css` and the font assets.
- Apply the Editorial Architect publishing shape before type checking. The article uses `asset.research.series`, `asset.research.kind`, `asset.research.figures`, and `asset.research.references`.
- Verify `/ideas`, `/ideas/oi-room-001-control-comparison`, and a missing slug on desktop and mobile. Capture keyboard focus, contents anchors, links, and printable metadata. Verify unknown research metadata is not fabricated for legacy articles.
- The integrator and Independent Reviewer own final gate decisions. No remote changes were made in this workstream.

The existing Causal Graph article has an original SVG diagram of its stated hypothetical gateway/queue trace gap and competing explanations. The title, description, and caption draw on the published article. The two visual branches are hypotheses for investigation, with no assertion of a validated incident outcome.
