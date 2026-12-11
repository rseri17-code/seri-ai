/**
 * SYNTHETIC TEST CONTENT, NOT A PUBLICATION.
 *
 * Exercises every feature of the research article template. Nothing here is a claim, a result or
 * an article. It must never be imported from app/, components/, lib/ or content/, and no route may
 * render it. scripts/validate-fixture-absent.mjs fails the check if the sentinel or slug below
 * appears in any build or shipped output.
 */
import type { ArticleData } from "../../app/ideas/_template/article-data";

export const FIXTURE_SENTINEL = "SYNTHETIC-FIXTURE-SENTINEL-7f3a9c2e-DO-NOT-SHIP";
export const FIXTURE_SLUG = "synthetic-fixture-render-check";
export const FIXTURE_NOTICE = "SYNTHETIC TEST CONTENT, NOT A PUBLICATION";

export const syntheticArticle: ArticleData = {
  title: `${FIXTURE_NOTICE}: placeholder title with enough words to wrap on a narrow screen`,
  dek: `Placeholder dek. Lorem ipsum dolor sit amet, no claim is made here. ${FIXTURE_SENTINEL}`,
  author: "Placeholder Author",
  notice: `${FIXTURE_NOTICE}. Lorem ipsum placeholder prose, invented classification, dummy dates. Rendered by a test script only.`,
  classification: {
    seriesTitle: "Synthetic Test Series",
    installment: 99,
    domain: "Template testing",
    status: "draft",
    articleType: "essay",
    researchId: "synthetic-test-000"
  },
  sections: [
    {
      id: "placeholder-opening",
      heading: "Placeholder opening section",
      blocks: [
        { type: "p", text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. This sentence carries an in-text citation{ref:rfc-2119} and nothing else of substance. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua." },
        { type: "p", text: "Ut enim ad minim veniam, quis nostrud exercitation ullamco. See {fig:layer-contract} for a placeholder diagram, then continue reading. A second citation to the same source{ref:rfc-2119} tests multiple back-links." }
      ]
    },
    {
      id: "a-deliberately-long-placeholder-heading-that-tests-wrapping-and-anchor-stability-at-narrow-widths",
      heading: "A deliberately long placeholder heading that tests wrapping and anchor stability at narrow widths",
      blocks: [
        { type: "p", text: "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.{ref:rfc-8174}{ref:otel-docs} Two adjacent citations should stay readable." },
        { type: "figure", figureId: "layer-contract" }
      ]
    },
    {
      id: "placeholder-subsection",
      heading: "Placeholder subsection",
      level: 3,
      blocks: [
        { type: "p", text: "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. {fig:hypothesis-structure} shows a second placeholder structure." },
        { type: "figure", figureId: "hypothesis-structure" },
        { type: "p", text: "Closing placeholder paragraph with no citation. Lorem ipsum, nothing more." }
      ]
    }
  ],
  figures: [
    {
      id: "layer-contract",
      title: "Placeholder: layers, evidence and a human approval boundary",
      caption: "SYNTHETIC TEST CONTENT. Structure generalized from the layer contracts and approval classes in the reference architecture. Not a validated result.",
      nodes: [
        { id: "telemetry", label: "Telemetry", kind: "source", rank: 0 },
        { id: "evidence", label: "Evidence layer", kind: "layer", rank: 1 },
        { id: "reasoning", label: "Reasoning layer", kind: "layer", rank: 2 },
        { id: "memory", label: "Memory layer", kind: "layer", rank: 3 },
        { id: "decision", label: "Decision packet", kind: "artifact", rank: 3 },
        { id: "operator", label: "Operator decision", kind: "human", rank: 4 }
      ],
      edges: [
        { from: "evidence", to: "telemetry", type: "reads-from", basis: "Reference architecture 4.4, evidence inputs include candidate signals" },
        { from: "reasoning", to: "evidence", type: "reads-from", basis: "Reference architecture 4.5, inputs include the evidence graph" },
        { from: "reasoning", to: "memory", type: "reads-from", basis: "Reference architecture 4.5, inputs include memory" },
        { from: "decision", to: "reasoning", type: "reads-from", basis: "Reference architecture 4.8, inputs include hypotheses" },
        { from: "decision", to: "evidence", type: "cites", basis: "Reference architecture 3 and 4.8, a recommendation carries its evidence" },
        { from: "decision", to: "operator", type: "requires-approval", basis: "Reference architecture 3 and 4.10, consequential action has approval boundaries" },
        { from: "memory", to: "operator", type: "derives-from", basis: "Reference architecture 4.6, memory inputs include decision records" }
      ]
    },
    {
      id: "hypothesis-structure",
      title: "Placeholder: competing explanations for an observation",
      caption: "SYNTHETIC TEST CONTENT. The existing causal graph figure expressed as data. Competing explanations narrow the search, they do not establish a cause.",
      nodes: [
        { id: "observation", label: "Trace context lost between gateway and queue", kind: "observation", rank: 0 },
        { id: "h-database", label: "Database is failing", kind: "hypothesis", rank: 1 },
        { id: "h-retries", label: "Frontend retries exhaust the pool", kind: "hypothesis", rank: 1 },
        { id: "gap", label: "Evidence that separates the two", kind: "missing-evidence", rank: 2 }
      ],
      edges: [
        { from: "h-database", to: "observation", type: "explains", basis: "Reference architecture 5, evidence relationship type explains" },
        { from: "h-retries", to: "observation", type: "explains", basis: "Reference architecture 5, evidence relationship type explains" },
        { from: "h-database", to: "gap", type: "requires", basis: "Reference architecture 5, hypothesis records missing evidence" },
        { from: "h-retries", to: "gap", type: "requires", basis: "Reference architecture 5, hypothesis records missing evidence" }
      ]
    }
  ],
  references: [
    { id: "rfc-2119", title: "RFC 2119: Key words for use in RFCs to indicate requirement levels", authors: ["Bradner, S."], venue: "IETF", year: 1997, url: "https://www.rfc-editor.org/rfc/rfc2119" },
    { id: "rfc-8174", title: "RFC 8174: Ambiguity of uppercase vs lowercase in RFC 2119 key words", authors: ["Leiba, B."], venue: "IETF", year: 2017, url: "https://www.rfc-editor.org/rfc/rfc8174" },
    { id: "otel-docs", title: "OpenTelemetry documentation", url: "https://opentelemetry.io/docs/", note: "Listed as a normative reference in the repository's reference architecture." }
  ],
  revisions: [
    { version: "v0.1", date: "2000-01-01", note: "Synthetic entry one. Dummy date. Placeholder text." },
    { version: "v0.2", date: "2000-01-02", note: "Synthetic entry two. Dummy date. Placeholder text." },
    { version: "v0.3", date: "2000-01-03", note: "Synthetic entry three. Dummy date. Placeholder text." }
  ]
};
