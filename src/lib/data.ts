import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { PRIVATE_BUCKET } from "@/lib/supabase/config";
import type { UniverseSlug } from "@/config/universes";

/**
 * Read helpers for the platform. All take the *user-session* client, so
 * Row Level Security guarantees users only ever see their own data.
 */

export type CreationRow = {
  id: string;
  universe: UniverseSlug;
  output: "image" | "plan";
  category: string | null;
  title: string;
  prompt: string;
  options: Record<string, unknown>;
  storage_path: string | null;
  plan: unknown;
  project_id: string | null;
  source_creation_id: string | null;
  is_favorite: boolean;
  created_at: string;
};

export type CreationView = CreationRow & { imageUrl: string | null };

export type ProjectRow = {
  id: string;
  name: string;
  description: string | null;
  universe: UniverseSlug | null;
  updated_at: string;
};

/**
 * Thrown when a read fails (network/database). Pages must not render a
 * failed read as "nothing here" — the platform error boundary offers a retry.
 */
export class DataUnavailableError extends Error {
  constructor(cause?: unknown) {
    super("We couldn't load your account data just now. Please try again.");
    this.name = "DataUnavailableError";
    this.cause = cause;
  }
}

function orThrow<T extends { error: unknown }>(result: T): T {
  if (result.error) {
    console.error("[data]", result.error);
    throw new DataUnavailableError(result.error);
  }
  return result;
}

const CREATION_COLS =
  "id, universe, output, category, title, prompt, options, storage_path, plan, project_id, source_creation_id, is_favorite, created_at";

/** Attach short-lived signed URLs to image creations (one batched request). */
export async function withImageUrls(sb: SupabaseClient, rows: CreationRow[]): Promise<CreationView[]> {
  const paths = rows.map((r) => r.storage_path).filter((p): p is string => Boolean(p) && !p!.startsWith("legacy/"));
  const urls = new Map<string, string>();
  if (paths.length) {
    const { data } = await sb.storage.from(PRIVATE_BUCKET).createSignedUrls(paths, 60 * 60);
    data?.forEach((d) => d.path && d.signedUrl && urls.set(d.path, d.signedUrl));
  }
  return rows.map((r) => ({ ...r, imageUrl: r.storage_path ? (urls.get(r.storage_path) ?? null) : null }));
}

export async function listCreations(
  sb: SupabaseClient,
  opts: { universe?: string; projectId?: string; q?: string; favorites?: boolean; limit?: number } = {},
) {
  let query = sb.from("creations").select(CREATION_COLS).order("created_at", { ascending: false }).limit(opts.limit ?? 60);
  if (opts.universe) query = query.eq("universe", opts.universe);
  if (opts.projectId) query = query.eq("project_id", opts.projectId);
  if (opts.favorites) query = query.eq("is_favorite", true);
  if (opts.q) {
    const term = opts.q.replace(/[%_,()]/g, " ").trim().slice(0, 80);
    if (term) query = query.or(`title.ilike.%${term}%,prompt.ilike.%${term}%`);
  }
  const { data } = orThrow(await query);
  return withImageUrls(sb, (data ?? []) as CreationRow[]);
}

export async function countCreations(sb: SupabaseClient, universe?: string) {
  let query = sb.from("creations").select("id", { count: "exact", head: true });
  if (universe) query = query.eq("universe", universe);
  const { count } = orThrow(await query);
  return count ?? 0;
}

export async function getCreation(sb: SupabaseClient, id: string) {
  const { data } = orThrow(await sb.from("creations").select(CREATION_COLS).eq("id", id).maybeSingle());
  if (!data) return null;
  return (await withImageUrls(sb, [data as CreationRow]))[0];
}

export async function listProjects(sb: SupabaseClient) {
  const { data } = orThrow(
    await sb.from("projects").select("id, name, description, universe, updated_at").order("updated_at", { ascending: false }),
  );
  return (data ?? []) as ProjectRow[];
}

export async function getAccountSummary(sb: SupabaseClient, userId: string) {
  const [profile, wallet, sub] = await Promise.all([
    sb.from("profiles").select("display_name, avatar_url").eq("id", userId).maybeSingle(),
    sb.from("credit_accounts").select("balance").eq("user_id", userId).maybeSingle(),
    sb
      .from("subscriptions")
      .select("plan_code, status, current_period_end")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  return {
    displayName: (profile.data?.display_name as string | null) || null,
    balance: (wallet.data?.balance as number | undefined) ?? null,
    plan: (sub.data?.plan_code as string | undefined) ?? "free",
    planStatus: (sub.data?.status as string | undefined) ?? "active",
  };
}

export async function listJobs(sb: SupabaseClient, limit = 10, universe?: string) {
  let query = sb
    .from("generation_jobs")
    .select("id, universe, output, status, error, cost, created_at, creation_id, params")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (universe) query = query.eq("universe", universe);
  const { data } = orThrow(await query);
  return (data ?? []) as {
    id: string;
    universe: UniverseSlug;
    output: string;
    status: "queued" | "running" | "succeeded" | "failed";
    error: string | null;
    cost: number;
    created_at: string;
    creation_id: string | null;
    params: { mode?: string; prompt?: string; galleryDesignId?: string | null } | null;
  }[];
}

export type UniverseSettings = {
  default_category: string | null;
  default_aspect: "1:1" | "3:4" | "4:3" | "16:9" | null;
  default_project_id: string | null;
  preferences: Record<string, string>;
};

export async function getUniverseSettings(sb: SupabaseClient, universe: string): Promise<UniverseSettings> {
  const { data } = orThrow(
    await sb
      .from("user_universe_settings")
      .select("default_category, default_aspect, default_project_id, preferences")
      .eq("universe", universe)
      .maybeSingle(),
  );
  return (data as UniverseSettings | null) ?? { default_category: null, default_aspect: null, default_project_id: null, preferences: {} };
}

/** IDs of gallery designs this user has favourited in a universe. */
export async function listGalleryFavoriteIds(sb: SupabaseClient, universe: string) {
  const { data } = orThrow(await sb.from("gallery_favorites").select("design_id").eq("universe", universe));
  return new Set(((data ?? []) as { design_id: string }[]).map((r) => r.design_id));
}

/** Public favourite counts per design (aggregate only) — drives "Trending". */
export async function galleryCounts(sb: SupabaseClient, universe: string) {
  const { data } = await sb.rpc("gallery_favorite_counts", { p_universe: universe });
  return new Map(((data ?? []) as { design_id: string; favorites: number }[]).map((r) => [r.design_id, Number(r.favorites)]));
}

export async function listTransactions(sb: SupabaseClient, limit = 30) {
  const { data } = orThrow(
    await sb.from("credit_transactions").select("id, amount, reason, kind, created_at").order("created_at", { ascending: false }).limit(limit),
  );
  return (data ?? []) as { id: string; amount: number; reason: string; kind: string | null; created_at: string }[];
}

export async function listNotifications(sb: SupabaseClient, limit = 10) {
  const { data } = await sb
    .from("notifications")
    .select("id, title, body, link, read_at, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data ?? []) as { id: string; title: string; body: string | null; link: string | null; read_at: string | null; created_at: string }[];
}

export { formatDate } from "./format";
