import type { ProductPlan } from "./generation-schema";

const list = (items: string[]) => items.map((i) => `- ${i}`).join("\n");

/** Export a Digital Universe product plan as portable Markdown. */
export function planToMarkdown(plan: ProductPlan): string {
  const parts: string[] = [`# ${plan.title}`, "", plan.summary];
  if (plan.audience) parts.push("", `**Audience:** ${plan.audience}`);
  if (plan.requirements.functional.length) parts.push("", "## Functional requirements", list(plan.requirements.functional));
  if (plan.requirements.nonFunctional.length) parts.push("", "## Quality requirements", list(plan.requirements.nonFunctional));
  if (plan.features.length) {
    parts.push("", "## Features", "| Feature | Description | Priority |", "| --- | --- | --- |");
    plan.features.forEach((f) => parts.push(`| ${f.name} | ${f.description.replace(/\|/g, "/")} | ${f.priority} |`));
  }
  if (plan.screens.length) parts.push("", "## Screens", list(plan.screens.map((s) => `**${s.name}** — ${s.purpose}`)));
  if (plan.userJourneys.length) parts.push("", "## User journeys", list(plan.userJourneys));
  if (plan.dataModel.length) parts.push("", "## Data model", list(plan.dataModel.map((e) => `**${e.entity}**: ${e.fields.join(", ")}`)));
  if (plan.techStack.length) parts.push("", "## Recommended stack", list(plan.techStack.map((t) => `**${t.layer}:** ${t.choice} — ${t.reason}`)));
  for (const [title, items] of [
    ["Integrations", plan.integrations],
    ["Testing", plan.testing],
    ["Launch checklist", plan.launch],
    ["Risks", plan.risks],
    ["Open questions", plan.openQuestions],
  ] as const) {
    if (items.length) parts.push("", `## ${title}`, list(items));
  }
  parts.push("", "---", "_Generated in YUGA Digital Universe — an AI starting point, not a quotation or built product._");
  return parts.join("\n");
}
