// Zod-free so the shared content barrel can import it without adding a
// browser dependency. content/research-metadata.ts builds the schema from it.

export const researchLifecycleStates = ["draft", "reserved", "in-review", "published", "superseded"] as const;
export type ResearchLifecycle = (typeof researchLifecycleStates)[number];

// Allow-list. Anything not named here is not public, including values this
// file has never heard of.
export const publicLifecycleStates: readonly ResearchLifecycle[] = ["published"];

export const researchSeries = {
  "architecting-intelligence": { id: "architecting-intelligence", title: "Architecting Intelligence" }
} as const;

// `established: false` domains are identifiers only. They carry no
// description of work and stay off every public surface until a public
// article references them (see publicResearchDomains).
export const researchDomains = [
  { id: "operational-intelligence", title: "Operational Intelligence", established: true },
  { id: "agentic-systems", title: "Agentic Systems", established: false },
  { id: "applied-intelligence", title: "Applied Intelligence", established: false }
] as const;
export type ResearchDomainId = (typeof researchDomains)[number]["id"];
export const researchDomainIds = researchDomains.map((domain) => domain.id) as [ResearchDomainId, ...ResearchDomainId[]];

type Lifecycled = { lifecycle?: unknown; synthetic?: unknown };

export function isPublicLifecycle(value: unknown) {
  return typeof value === "string" && (publicLifecycleStates as readonly string[]).includes(value);
}

/**
 * Single admission rule for article records.
 * - synthetic === true is never public, whatever the lifecycle says.
 * - Every explicit lifecycle (article or research level) must be an allow-listed state.
 * - A record with a research object and no lifecycle is not public (fail closed).
 * - A legacy article with neither keeps its pre-taxonomy behaviour (public).
 */
export function isPublicArticle(article: unknown) {
  if (typeof article !== "object" || article === null || Array.isArray(article)) return false;
  const record = article as Lifecycled & { research?: unknown };
  const research = record.research;
  const hasResearch = "research" in record;
  const researchRecord = typeof research === "object" && research !== null && !Array.isArray(research)
    ? research as Lifecycled
    : undefined;
  if (hasResearch && !researchRecord) return false;
  if (record.synthetic === true || researchRecord?.synthetic === true) return false;

  const hasArticleLifecycle = "lifecycle" in record;
  const hasResearchLifecycle = researchRecord !== undefined && "lifecycle" in researchRecord;
  if (hasArticleLifecycle && !isPublicLifecycle(record.lifecycle)) return false;
  if (hasResearchLifecycle && !isPublicLifecycle(researchRecord.lifecycle)) return false;

  return hasArticleLifecycle || hasResearchLifecycle || !hasResearch;
}

/** Domains that may appear publicly: established ones, plus any a public article references. */
export function publicResearchDomains(referencedByPublicArticles: Iterable<string | undefined>) {
  const referenced = new Set(referencedByPublicArticles);
  return researchDomains.filter((domain) => domain.established || referenced.has(domain.id));
}

/** Deploy-gate helper: records in the shipped article JSON that the admission rule would refuse. */
export function nonPublicArticleRecords<T>(records: readonly T[]) {
  return records.filter((record) => !isPublicArticle(record));
}
