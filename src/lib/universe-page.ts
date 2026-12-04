import "server-only";
import { notFound, redirect } from "next/navigation";
import { getUniverse } from "@/config/universes";
import { getCurrentUser } from "@/lib/supabase/server";

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Resolve the universe and the verified user for a universe-dashboard page. */
export async function loadUniversePage(params: Promise<{ universe: string }>, section = "") {
  const u = getUniverse((await params).universe);
  if (!u) notFound();
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) redirect(`/login?next=${encodeURIComponent(`/dashboard/${u.slug}${section ? `/${section}` : ""}`)}`);
  return { u, supabase, user };
}
