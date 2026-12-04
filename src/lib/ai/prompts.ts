import { getUniverse, type Universe, type UniverseSlug } from "@/config/universes";

/**
 * Domain-specific prompt engineering. Pure functions (no I/O) so every
 * universe's prompt construction is unit-testable.
 */

export type BuildInput = {
  universe: UniverseSlug;
  category: string;
  options: Record<string, string | string[]>;
  prompt: string;
  mode: "generate" | "edit";
  /** Aesthetic carried over from a creation in another universe */
  inspiredBy?: { universe: string; title: string; prompt: string };
};

const NO_TEXT = "No text, lettering, logos or watermarks in the image.";

/** Resolve whitelisted option values to their human labels; unknown values are dropped. */
export function resolveOptions(u: Universe, input: Pick<BuildInput, "category" | "options">) {
  const category = u.workspace.categories.find((c) => c.value === input.category)?.label;
  const resolved: Record<string, string> = {};
  for (const field of u.workspace.fields) {
    const raw = input.options[field.id];
    if (raw === undefined || raw === "") continue;
    if (field.kind === "text") {
      const text = String(raw).replace(/\s+/g, " ").trim().slice(0, field.maxLength ?? 120);
      if (text) resolved[field.id] = text;
    } else if (field.kind === "select") {
      const label = field.options.find((o) => o.value === raw)?.label;
      if (label) resolved[field.id] = label;
    } else {
      const values = (Array.isArray(raw) ? raw : [raw]).slice(0, field.max ?? 6);
      const labels = values
        .map((v) => field.options.find((o) => o.value === v)?.label)
        .filter((l): l is string => Boolean(l) && l !== "None");
      if (labels.length) resolved[field.id] = labels.join(", ");
    }
  }
  return { category, resolved };
}

function clean(text: string, max = 1200) {
  return text.replace(/\s+/g, " ").trim().slice(0, max);
}

function line(label: string, value?: string) {
  return value ? `${label}: ${value}.` : "";
}

function inspiration(i?: BuildInput["inspiredBy"]) {
  if (!i) return "";
  return `Carry the aesthetic of a related ${i.universe} creation ("${clean(i.title, 80)}": ${clean(i.prompt, 240)}) into this design.`;
}

export function buildImagePrompt(input: BuildInput): string {
  const u = getUniverse(input.universe);
  if (!u || u.workspace.output !== "image") throw new Error(`No image workflow for universe "${input.universe}"`);
  const { category, resolved: o } = resolveOptions(u, input);
  const brief = clean(input.prompt);
  const edit = input.mode === "edit";

  const parts: string[] = [];
  switch (u.slug) {
    case "fashion":
      parts.push(
        edit
          ? "Using the supplied reference image as the starting point, create a refined fashion design."
          : "Original fashion design concept.",
        line("Garment", category),
        line("Designed for", o.wearer),
        line("Style", o.style),
        line("Fabrics", o.fabrics),
        line("Silhouette", o.silhouette),
        line("Pattern", o.pattern),
        line("Colour palette", o.palette),
        `Design brief: ${brief}.`,
        `Presentation: ${o.presentation ?? "Editorial photograph"}, full garment clearly visible, accurate garment construction, seams and drape, realistic fabric texture, premium fashion photography lighting.`,
      );
      break;
    case "architecture":
      parts.push(
        edit
          ? "Using the supplied site or reference image, create an architectural concept visualisation."
          : "Architectural concept visualisation.",
        line("Building type", category),
        line("Architectural style", o.style),
        line("Primary materials", o.materials),
        line("Spatial concept", o.spatial),
        line("Setting", o.setting),
        line("View", o.view),
        line("Light", o.light),
        `Concept brief: ${brief}.`,
        "Coherent structure and believable proportions, refined material detailing, professional architectural photography or rendering. This is a conceptual visualisation, not a construction drawing.",
      );
      break;
    case "accessories":
      parts.push(
        edit
          ? "Using the supplied reference image, create a refined luxury product design."
          : "Luxury product design concept.",
        line("Product", category),
        line("Materials", o.materials),
        line("Shape", o.shape),
        line("Finish", o.finish),
        line("Gemstones", o.stones),
        line("Design language", o.style),
        `Design brief: ${brief}.`,
        `Presentation: ${o.presentation ?? "Macro product shot"}, precise craftsmanship and detailing, accurate metal and material reflections, controlled studio lighting, premium product photography.`,
      );
      break;
    case "interior":
      parts.push(
        edit
          ? "Redesign the room in the supplied photograph. Preserve its architecture — walls, windows, doors, ceiling height and camera perspective — while changing the interior design as described."
          : "Interior design concept.",
        line("Room", category),
        line("Interior style", o.style),
        line("Colour palette", o.palette),
        line("Materials", o.materials),
        line("Lighting", o.lighting),
        line("Furniture approach", o.furniture),
        line("Layout", o.layout),
        line("Décor", o.decor),
        `Design brief: ${brief}.`,
        "Realistic scale and furniture proportions, layered lighting, tactile materials, professional interior photography.",
      );
      break;
  }
  parts.push(inspiration(input.inspiredBy), NO_TEXT);
  return parts.filter(Boolean).join(" ");
}

/* ─── Digital Universe: structured product plan ───────────────────────── */

export const DIGITAL_SYSTEM_PROMPT = `You are YUGA Digital, a senior product strategist and software architect.
Turn the user's idea into a practical, honest product plan. Be specific to their business.
Never claim that anything has been built, deployed or tested. Recommend proven technologies.
Respond with a single JSON object exactly matching this shape:
{
  "title": string,
  "summary": string,
  "audience": string,
  "requirements": { "functional": string[], "nonFunctional": string[] },
  "features": [{ "name": string, "description": string, "priority": "must" | "should" | "could" }],
  "screens": [{ "name": string, "purpose": string }],
  "userJourneys": string[],
  "dataModel": [{ "entity": string, "fields": string[] }],
  "techStack": [{ "layer": string, "choice": string, "reason": string }],
  "integrations": string[],
  "testing": string[],
  "launch": string[],
  "risks": string[],
  "openQuestions": string[]
}
Keep lists focused: 5-10 features, 4-10 screens, 3-8 entities.`;

export function buildDigitalPlanPrompt(input: BuildInput): { system: string; user: string } {
  const u = getUniverse("digital")!;
  const { category, resolved: o } = resolveOptions(u, input);
  const user = [
    line("Project type", category),
    line("Platform", o.platform),
    line("Key features requested", o.features),
    line("Audience", o.audience),
    line("Technology preference", o.stack),
    line("Current stage", o.stage),
    line("Design direction", o.direction),
    `Idea: ${clean(input.prompt, 2000)}`,
    inspiration(input.inspiredBy),
  ]
    .filter(Boolean)
    .join("\n");
  return { system: DIGITAL_SYSTEM_PROMPT, user };
}
