"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createSupabaseAdminClient, getCurrentUser } from "@/lib/supabase/server";
import { PRIVATE_BUCKET } from "@/lib/supabase/config";
import { universeSlugs } from "@/config/universes";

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
