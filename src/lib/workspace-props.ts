import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Universe } from "@/config/universes";
import { aiStatus } from "@/lib/ai/registry";
import { isServerAdminConfigured } from "@/lib/supabase/server";
import { getUniverseSettings, listProjects } from "@/lib/data";

/** Shared server-side inputs for Create and Editor (settings defaults, projects, AI availability). */
export async function workspaceContext(sb: SupabaseClient, u: Universe) {
  const [settings, projects] = await Promise.all([getUniverseSettings(sb, u.slug), listProjects(sb)]);
  const ai = aiStatus();
  const canGenerate = isServerAdminConfigured() && (u.workspace.output === "image" ? ai.image : ai.text);
  return {
    canGenerate,
    settings,
    projects: projects.filter((p) => !p.universe || p.universe === u.slug).map((p) => ({ id: p.id, name: p.name })),
  };
}
