"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createSupabaseAdminClient, getCurrentUser } from "@/lib/supabase/server";
import { PRIVATE_BUCKET } from "@/lib/supabase/config";
import { getUniverse, universeSlugs } from "@/config/universes";
import { getGalleryDesign } from "@/config/gallery";

export type ActionResult = { ok: true; message?: string; id?: string } | { ok: false; message: string };

async function session() {
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) throw new Error("Please sign in again.");
  return { supabase, user };
}

function fail(err: unknown): ActionResult {
  return { ok: false, message: err instanceof Error ? err.message : "Something went wrong." };
}

const name = z.string().trim().min(1, "Please enter a name.").max(120, "Please keep names under 120 characters.");
const uuid = z.uuid();

/* ─── Projects ─────────────────────────────────────────────────────── */

export async function createProject(input: { name: string; universe?: string | null; description?: string }): Promise<ActionResult> {
  try {
    const parsed = z
      .object({
        name,
        universe: z.enum(universeSlugs as [string, ...string[]]).nullish(),
        description: z.string().trim().max(1000).optional(),
      })
      .parse(input);
    const { supabase, user } = await session();
    const { data, error } = await supabase
      .from("projects")
      .insert({ user_id: user.id, name: parsed.name, universe: parsed.universe ?? null, description: parsed.description || null })
      .select("id")
      .single();
    if (error) throw new Error("Could not create the project.");
    revalidatePath("/library");
    revalidatePath("/dashboard");
    return { ok: true, id: data.id, message: "Project created." };
  } catch (err) {
    return fail(err instanceof z.ZodError ? new Error(err.issues[0]?.message) : err);
  }
}

export async function renameProject(id: string, newName: string): Promise<ActionResult> {
  try {
    const { supabase } = await session();
    const { error } = await supabase.from("projects").update({ name: name.parse(newName) }).eq("id", uuid.parse(id));
    if (error) throw new Error("Could not rename the project.");
    revalidatePath("/library");
    return { ok: true, message: "Project renamed." };
  } catch (err) {
    return fail(err instanceof z.ZodError ? new Error(err.issues[0]?.message) : err);
  }
}

/** Deleting a project keeps its creations (they return to "Unsorted"). */
export async function deleteProject(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await session();
    const { error } = await supabase.from("projects").delete().eq("id", uuid.parse(id));
    if (error) throw new Error("Could not delete the project.");
    revalidatePath("/library");
    revalidatePath("/dashboard");
    return { ok: true, message: "Project deleted. Its creations were kept." };
  } catch (err) {
    return fail(err);
  }
}

/* ─── Creations ────────────────────────────────────────────────────── */

export async function renameCreation(id: string, title: string): Promise<ActionResult> {
  try {
    const { supabase } = await session();
    const t = z.string().trim().min(1, "Please enter a title.").max(160).parse(title);
    const { error } = await supabase.from("creations").update({ title: t }).eq("id", uuid.parse(id));
    if (error) throw new Error("Could not rename the creation.");
    revalidatePath("/library");
    return { ok: true, message: "Renamed." };
  } catch (err) {
    return fail(err instanceof z.ZodError ? new Error(err.issues[0]?.message) : err);
  }
}

export async function setFavorite(id: string, favorite: boolean): Promise<ActionResult> {
  try {
    const { supabase } = await session();
    const { error } = await supabase.from("creations").update({ is_favorite: Boolean(favorite) }).eq("id", uuid.parse(id));
    if (error) throw new Error("Could not update the creation.");
    revalidatePath("/library");
    return { ok: true };
  } catch (err) {
    return fail(err);
  }
}

export async function moveCreation(id: string, projectId: string | null): Promise<ActionResult> {
  try {
    const { supabase } = await session();
    const target = projectId ? uuid.parse(projectId) : null;
    // A database trigger also rejects projects owned by someone else.
    const { error } = await supabase.from("creations").update({ project_id: target }).eq("id", uuid.parse(id));
    if (error) throw new Error("Could not move the creation.");
    revalidatePath("/library");
    return { ok: true, message: target ? "Added to project." : "Removed from project." };
  } catch (err) {
    return fail(err);
  }
}

export async function deleteCreation(id: string): Promise<ActionResult> {
  try {
    const { supabase, user } = await session();
    const creationId = uuid.parse(id);
    const { data: row } = await supabase.from("creations").select("storage_path").eq("id", creationId).maybeSingle();
    if (!row) throw new Error("Creation not found.");
    const { error } = await supabase.from("creations").delete().eq("id", creationId);
    if (error) throw new Error("Could not delete the creation.");
    // Remove the private file too (server-side, after ownership was proven above).
    const admin = createSupabaseAdminClient();
    if (admin && row.storage_path?.startsWith(`${user.id}/`)) {
      await admin.storage.from(PRIVATE_BUCKET).remove([row.storage_path]);
    }
    revalidatePath("/library");
    revalidatePath("/dashboard");
    return { ok: true, message: "Creation deleted." };
  } catch (err) {
    return fail(err);
  }
}

/* ─── Account ──────────────────────────────────────────────────────── */

export async function updateProfile(displayName: string): Promise<ActionResult> {
  try {
    const { supabase, user } = await session();
    const value = z.string().trim().min(1, "Please enter your name.").max(80).parse(displayName);
    const { error } = await supabase.from("profiles").update({ display_name: value, updated_at: new Date().toISOString() }).eq("id", user.id);
    if (error) throw new Error("Could not update your profile.");
    revalidatePath("/account");
    revalidatePath("/dashboard");
    return { ok: true, message: "Profile updated." };
  } catch (err) {
    return fail(err instanceof z.ZodError ? new Error(err.issues[0]?.message) : err);
  }
}

export async function markNotificationsRead(): Promise<ActionResult> {
  try {
    const { supabase } = await session();
    await supabase.from("notifications").update({ read_at: new Date().toISOString() }).is("read_at", null);
    revalidatePath("/dashboard");
    revalidatePath("/account");
    return { ok: true };
  } catch (err) {
    return fail(err);
  }
}

/* ─── Gallery & universe settings ──────────────────────────────────── */

export async function toggleGalleryFavorite(designId: string, favorite: boolean): Promise<ActionResult> {
  try {
    const design = getGalleryDesign(String(designId));
    if (!design) throw new Error("Design not found.");
    const { supabase, user } = await session();
    if (favorite) {
      const { error } = await supabase
        .from("gallery_favorites")
        .upsert({ user_id: user.id, design_id: design.id, universe: design.universe }, { onConflict: "user_id,design_id", ignoreDuplicates: true });
      if (error) throw new Error("Could not save the favourite.");
    } else {
      const { error } = await supabase.from("gallery_favorites").delete().eq("design_id", design.id);
      if (error) throw new Error("Could not remove the favourite.");
    }
    revalidatePath(`/dashboard/${design.universe}`, "layout");
    return { ok: true, message: favorite ? "Added to favourites." : "Removed from favourites." };
  } catch (err) {
    return fail(err);
  }
}

export async function saveUniverseSettings(
  universe: string,
  input: { defaultCategory?: string | null; defaultAspect?: string | null; defaultProjectId?: string | null; preferences?: Record<string, string> },
): Promise<ActionResult> {
  try {
    const u = getUniverse(universe);
    if (!u) throw new Error("Unknown universe.");
    const category = input.defaultCategory && u.workspace.categories.some((c) => c.value === input.defaultCategory) ? input.defaultCategory : null;
    const aspect = ["1:1", "3:4", "4:3", "16:9"].includes(String(input.defaultAspect)) ? input.defaultAspect : null;
    const projectId = input.defaultProjectId ? uuid.parse(input.defaultProjectId) : null;
    // Only keep preferences that are real select options of this universe.
    const preferences: Record<string, string> = {};
    for (const [k, v] of Object.entries(input.preferences ?? {})) {
      const field = u.workspace.fields.find((f) => f.id === k && f.kind === "select");
      if (field && field.kind === "select" && field.options.some((o) => o.value === v)) preferences[k] = v;
    }
    const { supabase, user } = await session();
    const { error } = await supabase.from("user_universe_settings").upsert(
      {
        user_id: user.id,
        universe: u.slug,
        default_category: category,
        default_aspect: aspect,
        default_project_id: projectId,
        preferences,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,universe" },
    );
    if (error) throw new Error("Could not save settings.");
    revalidatePath(`/dashboard/${u.slug}`, "layout");
    return { ok: true, message: "Settings saved." };
  } catch (err) {
    return fail(err);
  }
}
