/**
 * Data contract for the research article template.
 *
 * Every field except title, dek, author, sections and revisions is optional, and the template
 * renders only what is present. That is the graceful degradation path while the publishing schema
 * does not yet carry the new fields (see docs/seri-ai-2-phase2/editorial-schema-requests.md).
 *
 * Inline markers in paragraph text: {ref:<reference id>} renders a numbered citation that links to
 * the reference and back, {fig:<figure id>} renders a link to the figure.
 */
import { validateFigure, type FigureData } from "./figure-model";

export const STATUS_LABELS = {
  draft: "Draft",
  "in-review": "In review",
  published: "Published",
  revised: "Revised"
} as const;
export const ARTICLE_TYPE_LABELS = {
  essay: "Essay",
  "reference-architecture": "Reference architecture",
  "field-note": "Field note",
  "case-study": "Case study"
} as const;

export type Block = { type: "p"; text: string } | { type: "figure"; figureId: string };
export type Section = { id: string; heading: string; level?: 2 | 3; blocks: Block[] };
export type Reference = {
  id: string;
  title: string;
  authors?: string[];
  venue?: string;
  year?: number;
  url?: string;
  note?: string;
};
export type Revision = { version: string; date: string; note: string };
export type Classification = {
  seriesTitle?: string;
  installment?: number;
  domain?: string;
  status?: keyof typeof STATUS_LABELS;
  articleType?: keyof typeof ARTICLE_TYPE_LABELS;
  researchId?: string;
};

export type ArticleData = {
  title: string;
  dek: string;
  author: string;
  /** Visible banner, for example the synthetic-content marker. Omit for real articles. */
  notice?: string;
  classification?: Classification;
  sections: Section[];
  figures?: FigureData[];
  references?: Reference[];
  revisions: Revision[];
};

export const RESERVED_IDS = ["contents", "references", "revision-history", "main"];
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const TOKEN = /\{(ref|fig):([a-z0-9-]+)\}/g;

export function validateArticle(a: ArticleData): string[] {
  const errors: string[] = [];
  if (!a.title.trim()) errors.push("title is required");
  if (!a.dek.trim()) errors.push("dek is required");
  if (!a.author.trim()) errors.push("author is required");
  if (!a.sections.length) errors.push("at least one section is required");

  const anchors = new Set<string>(RESERVED_IDS);
  for (const s of a.sections) {
    if (!ID.test(s.id)) errors.push(`section id "${s.id}" must be kebab-case`);
    if (anchors.has(s.id)) errors.push(`duplicate or reserved section id "${s.id}"`);
    anchors.add(s.id);
    if (!s.heading.trim()) errors.push(`section "${s.id}" needs a heading`);
  }
  if (a.sections[0]?.level === 3) errors.push("first section must be level 2");

  const figures = a.figures ?? [];
  const figIds = new Set<string>();
  for (const f of figures) {
    errors.push(...validateFigure(f));
    if (figIds.has(f.id)) errors.push(`duplicate figure id "${f.id}"`);
    figIds.add(f.id);
  }
  const refs = a.references ?? [];
  const refIds = new Set<string>();
  for (const r of refs) {
    if (!ID.test(r.id)) errors.push(`reference id "${r.id}" must be kebab-case`);
    if (refIds.has(r.id)) errors.push(`duplicate reference id "${r.id}"`);
    refIds.add(r.id);
    if (!r.title.trim()) errors.push(`reference "${r.id}" needs a title`);
    if (r.url && !/^https:\/\//.test(r.url)) errors.push(`reference "${r.id}" url must be https`);
  }

  const placed = new Map<string, number>();
  for (const s of a.sections) {
    for (const b of s.blocks) {
      if (b.type === "figure") {
        if (!figIds.has(b.figureId)) errors.push(`section "${s.id}" places unknown figure "${b.figureId}"`);
        placed.set(b.figureId, (placed.get(b.figureId) ?? 0) + 1);
      } else {
        for (const m of b.text.matchAll(TOKEN)) {
          const [, kind, id] = m;
          if (kind === "ref" && !refIds.has(id)) errors.push(`section "${s.id}" cites unknown reference "${id}"`);
          if (kind === "fig" && !figIds.has(id)) errors.push(`section "${s.id}" links unknown figure "${id}"`);
        }
      }
    }
  }
  for (const id of figIds) {
    if (placed.get(id) !== 1) errors.push(`figure "${id}" must be placed exactly once (placed ${placed.get(id) ?? 0})`);
  }

  if (!a.revisions.length) errors.push("revision history needs at least one entry");
  const versions = new Set<string>();
  a.revisions.forEach((r, i) => {
    if (!DATE.test(r.date) || Number.isNaN(Date.parse(r.date))) errors.push(`revision ${i + 1} date must be YYYY-MM-DD`);
    if (i > 0 && r.date < (a.revisions[i - 1]?.date ?? "")) errors.push(`revision ${i + 1} is dated before the previous entry`);
    if (!r.version.trim() || !r.note.trim()) errors.push(`revision ${i + 1} needs version and note`);
    if (versions.has(r.version)) errors.push(`duplicate revision version "${r.version}"`);
    versions.add(r.version);
  });
  const c = a.classification;
  if (c) {
    if (c.status && !(c.status in STATUS_LABELS)) errors.push(`unknown status "${c.status}"`);
    if (c.articleType && !(c.articleType in ARTICLE_TYPE_LABELS)) errors.push(`unknown article type "${c.articleType}"`);
    if (c.installment !== undefined && (!Number.isInteger(c.installment) || c.installment < 1)) errors.push("installment must be a positive integer");
    if (c.installment !== undefined && !c.seriesTitle) errors.push("installment requires seriesTitle");
  }
  return errors;
}

export function assertArticle(a: ArticleData): void {
  const errors = validateArticle(a);
  if (errors.length) throw new Error(`Invalid article data: ${errors.join("; ")}`);
}
