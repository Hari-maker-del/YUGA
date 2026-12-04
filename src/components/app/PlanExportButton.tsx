"use client";

import type { ProductPlan } from "@/lib/generation-schema";
import { planToMarkdown } from "@/lib/plan-markdown";

export function PlanExportButton({ plan }: { plan: ProductPlan }) {
  return (
    <button
      type="button"
      onClick={() => {
        const url = URL.createObjectURL(new Blob([planToMarkdown(plan)], { type: "text/markdown" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = `${plan.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60) || "yuga-plan"}.md`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }}
      className="mt-6 rounded-full border border-line-strong px-4 py-2 text-xs uppercase tracking-[0.18em] text-ivory/80 hover:border-gold hover:text-gold"
    >
      Export as Markdown
    </button>
  );
}
