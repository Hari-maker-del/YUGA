import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabasePublishableKey, supabaseUrl } from "./config";
import { isTransientAuthError } from "@/lib/auth-errors";

/**
 * Supabase client bound to the signed-in user's session (RLS applies).
 * Returns null when Supabase is not configured.
 */
export async function createSupabaseServerClient(): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured()) return null;
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component: the proxy refreshes sessions instead.
        }
      },
    },
  });
}

/** Thrown when Supabase Auth cannot be reached — distinct from "signed out". */
export class AuthServiceUnavailableError extends Error {
  constructor() {
    super("We couldn't reach the account service. Please try again.");
    this.name = "AuthServiceUnavailableError";
  }
}

/**
 * The current user, verified with Supabase Auth (never trusts the cookie
 * alone). A transient network failure is retried once and then surfaced as
 * AuthServiceUnavailableError — it is never mistaken for a signed-out user.
 */
export async function getCurrentUser() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { supabase: null, user: null } as const;
  for (let attempt = 0; attempt < 2; attempt++) {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (user || !isTransientAuthError(error)) return { supabase, user } as const;
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new AuthServiceUnavailableError();
}

/**
 * Service-role client for trusted server work (jobs, credits, storage writes).
 * Bypasses RLS — use only after verifying the user and ownership yourself.
 */
export function createSupabaseAdminClient(): SupabaseClient | null {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!isSupabaseConfigured() || !key) return null;
  return createClient(supabaseUrl, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export function isServerAdminConfigured() {
  return Boolean(isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY);
}
