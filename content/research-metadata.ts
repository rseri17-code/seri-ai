import * as z from "zod";
import { researchDomainIds, researchLifecycleStates } from "./research-lifecycle";

export * from "./research-lifecycle";

const label = z.string().trim().min(1);
const identifier = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const publicPath = z.string().regex(/^\/[a-z0-9][a-z0-9/._#-]*$/i)
  .refine((path) => !path.includes("..") && !path.includes("//"));
const httpsUrl = z.string().url().refine((url) => new URL(url).protocol === "https:");

export const researchMetadata = z.object({
  id: identifier,
  // Taxonomy extension. Every field below is optional. Admission treats a
  // research record with no lifecycle as not public (isPublicArticle).
  lifecycle: z.enum(researchLifecycleStates).optional(),
  synthetic: z.boolean().optional(),
  domain: z.enum(researchDomainIds).optional(),
  articleType: identifier.optional(),
  classification: identifier.optional(),
  series: z.object({
    id: identifier,
    title: label,
    number: z.number().int().positive()
  }).strict(),
  kind: z.enum(["hypothesis", "reference-architecture", "validated-outcome"]),
  references: z.array(z.object({ title: label, url: z.union([publicPath, httpsUrl]) }).strict()),
  figures: z.array(z.object({
    src: publicPath.refine((path) => path.endsWith(".svg")),
    alt: label,
    caption: label,
    width: z.number().int().positive(),
    height: z.number().int().positive()
  }).strict()),
  related: z.array(publicPath)
}).strict();

export type ResearchMetadata = z.infer<typeof researchMetadata>;
