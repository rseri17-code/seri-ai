// Test-only fixtures for scripts/validate-draft-exclusion.mjs. Nothing here is
// imported by the app. The validator copies the app into a temp directory and
// injects these records there, so the real checkout is never modified.
export const SENTINEL = "ZQXV-SENTINEL-7F3A91C4";
export const CONTROL_SENTINEL = "ZQXV-CONTROL-2B6E08D5";

const body = (label, sentinel) => [
  `${sentinel} ${label} paragraph one about lattice provenance ledgers and nothing else.`,
  `Second paragraph repeats ${sentinel} so any index that tokenises the body will match it.`
];

function article(variant, overrides = {}, research = {}) {
  const slug = `zqxv-${variant}-fixture`;
  const title = `Zqxv ${variant} Lattice Ledger`;
  return {
    variant,
    slug,
    title,
    record: {
      slug,
      title,
      dek: `${SENTINEL} fixture dek for the ${variant} variant, written only to be searched for.`,
      theme: "Operational Intelligence",
      date: "2026-12-01",
      readingTime: "2 min",
      body: body(variant, SENTINEL),
      author: "Fixture Author",
      versionHistory: [{ version: "v1", date: "2026-12-01", note: "Fixture revision." }],
      research: {
        id: `zqxv-${variant}`,
        series: { id: "architecting-intelligence", title: "Architecting Intelligence", number: 90 + variant.length },
        kind: "hypothesis",
        references: [],
        figures: [],
        related: [],
        domain: "applied-intelligence",
        ...research
      },
      ...overrides
    }
  };
}

export const nonPublicArticles = [
  article("draft", {}, { lifecycle: "draft" }),
  article("reserved", {}, { lifecycle: "reserved" }),
  article("in-review", {}, { lifecycle: "in-review" }),
  article("superseded", {}, { lifecycle: "superseded" }),
  article("published-synthetic", {}, { lifecycle: "published", synthetic: true }),
  article("published-synthetic-top", { synthetic: true }, { lifecycle: "published" }),
  article("research-no-lifecycle", {}, {}),
  article("bogus-lifecycle", {}, { lifecycle: "Published" }),
  article("conflict-top-published", { lifecycle: "published" }, { lifecycle: "draft" }),
  article("conflict-research-published", { lifecycle: "draft" }, { lifecycle: "published" }),
  article("null-top-lifecycle", { lifecycle: null }, { lifecycle: "published" }),
  article("null-research-lifecycle", { lifecycle: "published" }, { lifecycle: null }),
  article("malformed-research", { lifecycle: "published", research: [] }),
  (() => {
    const a = article("legacy-null-lifecycle", { lifecycle: null });
    delete a.record.research;
    return a;
  })(),
  (() => {
    const a = article("legacy-shape-draft", { lifecycle: "draft" });
    delete a.record.research;
    return a;
  })()
];

export const controlArticle = (() => {
  const a = article("control", { date: "2099-01-01", versionHistory: [{ version: "v1", date: "2099-01-01", note: "Control revision." }] }, { lifecycle: "published", domain: "agentic-systems" });
  a.record.dek = `${CONTROL_SENTINEL} control dek, a genuinely published record that every surface must show.`;
  a.record.body = body("control", CONTROL_SENTINEL);
  a.record.research.series.number = 98;
  return a;
})();

export const wikiVariants = ["draft", "review", "approved", "archived"].map((status) => ({
  status,
  slug: `zqxv-wiki-${status}-fixture`,
  title: `Zqxv Wiki ${status} Lattice Note`,
  mdx: (slug, title) => `---\ntitle: "${title}"\ndescription: "${SENTINEL} wiki fixture description long enough to look real."\ncategory: "Operational Intelligence"\ntags: ["Evidence Layer"]\nstatus: "${status}"\ncreatedAt: "2026-12-01"\nupdatedAt: "2026-12-01"\nrelated: []\n---\n\n${SENTINEL} wiki fixture body for the ${status} variant.\n`
}));

export const registryVariants = ["planned", "draft"].map((status) => ({
  status,
  slug: `zqxv-registry-${status}-fixture`,
  title: `Zqxv Registry ${status} Lattice Asset`,
  route: `/wiki/zqxv-registry-${status}-fixture`
}));

export const reservationOnly = {
  id: "zqxv-ai-099",
  number: 99,
  title: "Zqxv Reservation Only Lattice Ledger",
  status: "reserved"
};

export const slugify = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
