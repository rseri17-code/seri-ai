# SERI.AI 2.0 knowledge engineering handoff

Knowledge Engineer `/root/knowledge` worked on `codex/seri-ai-2-knowledge` from `0d072be`. The editorial metadata contract in `12ea20a` is an integration dependency. The orchestrator owns merge order and acceptance.

| Capability | Baseline | Change and evidence |
| --- | --- | --- |
| Canonical source registry and local source index | Implemented | Published records retain their source IDs and URLs. Optional published research identifiers, series identity, and classification feed the same Search and Ask sources. Existing article prose, tags, and author fallback are preserved for records without the new fields. |
| Publishing graph | Implemented | Reviewed the editorial projection of research metadata and explicit related assets. Current corpus remains at 63 assets and 8,071 relationships. |
| Search and deterministic Ask grounding | Implemented | Reviewed `lib/search.ts`, `app/search/page.tsx` and `app/api/ask/route.ts`. The deployed Ask route computes local sources from the public index before resolving grounded context. The publication validator checks a published article on both search paths and in local Ask context. |
| Research-series lifecycle | Partial | The deploy gate validates supplied schema, author, revision chronology, unique research identifiers, series ordinals, adjacent published graph targets, and local SVG existence. The first article is reserved in the editorial operations manifest. Its title, slug, and ID are absent from the indexes, graph, search, local Ask, RSS, sitemap, changelog, and `llms.txt`. |
| Provider-backed Ask and vector refresh | Configuration dependent | The ingestion route reuses the public source index and its safety gate. A published research change reaches installed vector stores only after an authorized ingestion operation. Existing ingestion inserts rows and does not reconcile stale copies. This branch never invoked ingestion or inspected production credentials. |

Baseline `validate:publishing`, `validate:knowledge-graph`, `validate:discovery`, and `validate:retrieval` passed. The deterministic Ask suite passed 124 of 124 fixtures with provider keys unset by its harness. After applying the editorial and knowledge changes together in the knowledge worktree, publication, graph, discovery, retrieval, and type checking passed. Retrieval covered 74 canonical queries and seven production-delivery queries.

An isolated process applied synthetic metadata to a copy of a published article in memory. Assertions passed for unchanged article identity and URL, distinct publication and revision dates, attribution, graph and related work, publication and public search, local Ask retrieval by research identifier, RSS presence, and sitemap modification date. No synthetic article or metadata was written to disk or submitted to a provider.

Owned paths are `lib/content.ts`, `scripts/validate-publishing-discovery.mjs` and this handoff. The reviewer should verify a 404 for the reserved article path against the integrated app. Full build, browser evidence, and remote publication are release workstream gates.
