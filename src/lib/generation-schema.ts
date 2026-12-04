import { z } from "zod";
import { universeSlugs, type UniverseSlug } from "@/config/universes";

/** Request contract for POST /api/generate (shared by client and server). */
export const generateRequestSchema = z.object({
  universe: z.enum(universeSlugs as [UniverseSlug, ...UniverseSlug[]]),
  category: z.string().min(1).max(60),
  options: z.record(z.string().max(40), z.union([z.string().max(160), z.array(z.string().max(60)).max(12)])),
  prompt: z.string().trim().min(8, "Describe your idea in a little more detail.").max(2000),
  aspectRatio: z.enum(["1:1", "3:4", "4:3", "16:9"]).default("1:1"),
  mode: z.enum(["generate", "edit"]).default("generate"),
  projectId: z.uuid().nullish(),
  /** An uploaded reference (uploaded_assets.id) */
  sourceAssetId: z.uuid().nullish(),
  /** A previous creation to refine or draw inspiration from */
  sourceCreationId: z.uuid().nullish(),
  /** A curated gallery design used as the starting point / reference */
  galleryDesignId: z.string().regex(/^[a-z0-9-]{3,120}$/).nullish(),
  /** Client-generated; repeating it never double-charges */
  idempotencyKey: z.uuid(),
});

export type GenerateRequest = z.infer<typeof generateRequestSchema>;

/** Shape of a Digital Universe product plan (validated before storing). */
export const productPlanSchema = z.object({
  title: z.string().min(1).max(200),
  summary: z.string().max(2000),
  audience: z.string().max(600).default(""),
  requirements: z
    .object({ functional: z.array(z.string()).default([]), nonFunctional: z.array(z.string()).default([]) })
    .default({ functional: [], nonFunctional: [] }),
  features: z
    .array(z.object({ name: z.string(), description: z.string(), priority: z.enum(["must", "should", "could"]).catch("should") }))
    .default([]),
  screens: z.array(z.object({ name: z.string(), purpose: z.string() })).default([]),
  userJourneys: z.array(z.string()).default([]),
  dataModel: z.array(z.object({ entity: z.string(), fields: z.array(z.string()) })).default([]),
  techStack: z.array(z.object({ layer: z.string(), choice: z.string(), reason: z.string() })).default([]),
  integrations: z.array(z.string()).default([]),
  testing: z.array(z.string()).default([]),
  launch: z.array(z.string()).default([]),
  risks: z.array(z.string()).default([]),
  openQuestions: z.array(z.string()).default([]),
});

export type ProductPlan = z.infer<typeof productPlanSchema>;
