import { Info } from "lucide-react";
import { aiStatus } from "@/lib/ai/registry";
import { isServerAdminConfigured } from "@/lib/supabase/server";

/**
 * Honest status banner: tells the user when generation cannot run on this
 * deployment, instead of letting them discover it through a failed click.
 */
export function ConfigNotice({ output }: { output?: "image" | "plan" }) {
  const ai = aiStatus();
  const server = isServerAdminConfigured();
  const aiReady = output === "plan" ? ai.text : output === "image" ? ai.image : ai.image && ai.text;
  if (server && aiReady) return null;
  return (
    <p role="status" className="flex gap-3 rounded-[var(--radius-soft)] border border-gold/30 bg-gold/5 p-4 text-sm leading-relaxed text-ivory/80">
      <Info aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.5} />
      <span>
        AI generation is not switched on for this deployment yet
        {!server ? " (server storage is not configured)" : " (no AI provider is configured)"}. You can explore every
        workspace and organise your library; generating is disabled and no credits will be used.
      </span>
    </p>
  );
}
