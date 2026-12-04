import { NextResponse } from "next/server";
import { generateRequestSchema } from "@/lib/generation-schema";
import { runGeneration } from "@/lib/generation/service";
import { createSupabaseAdminClient, getCurrentUser } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Image generation can take a while; allow up to 5 minutes.
export const maxDuration = 300;

export async function POST(request: Request) {
  let user;
  try {
    ({ user } = await getCurrentUser());
  } catch {
    return NextResponse.json({ ok: false, message: "We couldn't reach the account service. Please try again." }, { status: 503 });
  }
  if (!user) return NextResponse.json({ ok: false, code: "unauthenticated", message: "Please sign in." }, { status: 401 });

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { ok: false, code: "server_not_configured", message: "Generation is not configured on this server yet. No credits were used." },
      { status: 503 },
    );
  }

  if (!rateLimit(`generate:${user.id}`, 12, 60_000).allowed) {
    return NextResponse.json(
      { ok: false, code: "rate_limited", message: "You're creating very quickly. Please wait a moment." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > 32_000) return NextResponse.json({ ok: false, message: "Request too large." }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  const parsed = generateRequestSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { ok: false, code: "invalid", message: first?.message ?? "Invalid request.", field: first?.path[0] },
      { status: 422 },
    );
  }

  const outcome = await runGeneration(parsed.data, { admin, userId: user.id });
  return NextResponse.json(outcome, { status: outcome.status });
}
