import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getUniverse } from "@/config/universes";
import { getGalleryDesign } from "@/config/gallery";
import { aiStatus, getImageProvider, getTextProvider } from "@/lib/ai/registry";
import { buildDigitalPlanPrompt, buildImagePrompt, type BuildInput } from "@/lib/ai/prompts";
import { AiNotConfiguredError, AiProviderError } from "@/lib/ai/types";
import { productPlanSchema, type GenerateRequest } from "@/lib/generation-schema";
import { PRIVATE_BUCKET } from "@/lib/supabase/config";

export type GenerationOutcome =
  | {
      ok: true;
      status: 200;
      creation: { id: string; title: string; output: "image" | "plan"; imageUrl?: string; plan?: unknown };
      jobId: string;
      balance: number | null;
    }
  | { ok: false; status: number; code: string; message: string; jobId?: string };

type Deps = {
  admin: SupabaseClient;
  userId: string;
  env?: Record<string, string | undefined>;
};

const fail = (status: number, code: string, message: string, jobId?: string): GenerationOutcome => ({
  ok: false,
  status,
  code,
  message,
  jobId,
});

async function balanceOf(admin: SupabaseClient, userId: string) {
  const { data } = await admin.from("credit_accounts").select("balance").eq("user_id", userId).maybeSingle();
  return (data?.balance as number | undefined) ?? null;
}

async function signedUrl(admin: SupabaseClient, path: string) {
  const { data } = await admin.storage.from(PRIVATE_BUCKET).createSignedUrl(path, 60 * 60);
  return data?.signedUrl;
}

async function download(admin: SupabaseClient, path: string) {
  const { data, error } = await admin.storage.from(PRIVATE_BUCKET).download(path);
  if (error || !data) return null;
  return { bytes: new Uint8Array(await data.arrayBuffer()), mimeType: data.type || "image/png" };
}

/** A job still queued/running after this long can no longer be alive (max function duration is 300s). */
export const STALE_JOB_MS = 10 * 60 * 1000;

/**
 * Marks this user's abandoned jobs as failed and refunds them (exactly once,
 * enforced by the database). Safe to call on every request.
 */
export async function recoverStaleJobs(admin: SupabaseClient, userId: string, now = Date.now()) {
  const cutoff = new Date(now - STALE_JOB_MS).toISOString();
  const { data: stale } = await admin
    .from("generation_jobs")
    .select("id")
    .eq("user_id", userId)
    .in("status", ["queued", "running"])
    .lt("created_at", cutoff);
  for (const job of (stale ?? []) as { id: string }[]) {
    await admin
      .from("generation_jobs")
      .update({ status: "failed", error: "Timed out before completing.", finished_at: new Date(now).toISOString() })
      .eq("id", job.id)
      .in("status", ["queued", "running"]);
    await admin.rpc("yuga_refund_credits", { p_job_id: job.id });
  }
  return (stale ?? []).length;
}

function titleFrom(prompt: string) {
  const t = prompt.replace(/\s+/g, " ").trim();
  return t.length > 70 ? `${t.slice(0, 67).trimEnd()}…` : t;
}

/**
 * Runs one generation end-to-end. Credits are reserved before the provider
 * call and refunded exactly once if anything fails. Repeating a request with
 * the same idempotency key returns the original result and never re-charges.
 */
export async function runGeneration(input: GenerateRequest, { admin, userId, env = process.env }: Deps): Promise<GenerationOutcome> {
  const universe = getUniverse(input.universe);
  if (!universe) return fail(400, "invalid", "Unknown universe.");
  const output = universe.workspace.output;
  if (!universe.workspace.categories.some((c) => c.value === input.category)) {
    return fail(422, "invalid", `Choose a ${universe.workspace.categoryLabel.toLowerCase()}.`);
  }
  if (input.mode === "edit" && (!universe.workspace.referenceImage || !universe.workspace.referenceImage.editMode)) {
    return fail(422, "invalid", "This universe does not support editing an image.");
  }

  // 1. Never charge when generation cannot run.
  const status = aiStatus(env);
  if ((output === "image" && !status.image) || (output === "plan" && !status.text)) {
    return fail(503, "ai_not_configured", "AI generation is not configured yet. No credits were used.");
  }

  // Recover this user's jobs that were cut off mid-flight (timeout/crash),
  // so their reserved credits are never stranded.
  await recoverStaleJobs(admin, userId);

  // 2. Idempotency: a repeated request returns the original job.
  const { data: existing } = await admin
    .from("generation_jobs")
    .select("id, status, creation_id, error")
    .eq("user_id", userId)
    .eq("idempotency_key", input.idempotencyKey)
    .maybeSingle();
  if (existing) {
    if (existing.status === "succeeded" && existing.creation_id) {
      const { data: c } = await admin
        .from("creations")
        .select("id, title, output, storage_path, plan")
        .eq("id", existing.creation_id)
        .eq("user_id", userId)
        .maybeSingle();
      if (c) {
        return {
          ok: true,
          status: 200,
          jobId: existing.id,
          balance: await balanceOf(admin, userId),
          creation: {
            id: c.id,
            title: c.title,
            output: c.output,
            imageUrl: c.storage_path ? await signedUrl(admin, c.storage_path) : undefined,
            plan: c.plan ?? undefined,
          },
        };
      }
    }
    if (existing.status === "failed") return fail(409, "failed", existing.error ?? "This request failed.", existing.id);
    return fail(409, "in_progress", "This request is already being processed.", existing.id);
  }

  // 3. Ownership checks for everything the request references.
  if (input.projectId) {
    const { data: p } = await admin.from("projects").select("id").eq("id", input.projectId).eq("user_id", userId).maybeSingle();
    if (!p) return fail(404, "not_found", "Project not found.");
  }
  let sourceImage: { bytes: Uint8Array; mimeType: string } | undefined;
  let inspiredBy: BuildInput["inspiredBy"];
  if (input.sourceAssetId) {
    const { data: a } = await admin
      .from("uploaded_assets")
      .select("storage_path")
      .eq("id", input.sourceAssetId)
      .eq("user_id", userId)
      .maybeSingle();
    if (!a) return fail(404, "not_found", "Reference image not found.");
    sourceImage = (await download(admin, a.storage_path)) ?? undefined;
    if (!sourceImage) return fail(422, "invalid", "The reference image could not be read.");
  }
  if (input.sourceCreationId) {
    const { data: c } = await admin
      .from("creations")
      .select("universe, title, prompt, storage_path")
      .eq("id", input.sourceCreationId)
      .eq("user_id", userId)
      .maybeSingle();
    if (!c) return fail(404, "not_found", "Source creation not found.");
    if (c.universe === input.universe && input.mode === "edit" && c.storage_path && !sourceImage) {
      sourceImage = (await download(admin, c.storage_path)) ?? undefined;
    } else {
      inspiredBy = { universe: getUniverse(c.universe)?.name ?? c.universe, title: c.title, prompt: c.prompt };
    }
  }
  if (input.galleryDesignId) {
    // Resolved server-side from the curated catalogue — never trusted from the client.
    const g = getGalleryDesign(input.galleryDesignId);
    if (!g || g.universe !== input.universe) return fail(404, "not_found", "Gallery design not found.");
    inspiredBy ??= { universe: `${universe.name} gallery`, title: g.title, prompt: g.prompt };
  }
  if (input.mode === "edit" && !sourceImage) return fail(422, "invalid", "Add a reference image to edit.");

  // 4. Create the job, then reserve credits atomically.
  const cost = universe.workspace.cost;
  const { data: job, error: jobError } = await admin
    .from("generation_jobs")
    .insert({
      user_id: userId,
      universe: input.universe,
      output,
      idempotency_key: input.idempotencyKey,
      cost,
      params: {
        category: input.category,
        options: input.options,
        prompt: input.prompt,
        aspectRatio: input.aspectRatio,
        mode: input.mode,
        projectId: input.projectId ?? null,
        sourceAssetId: input.sourceAssetId ?? null,
        sourceCreationId: input.sourceCreationId ?? null,
        galleryDesignId: input.galleryDesignId ?? null,
      },
    })
    .select("id")
    .single();
  if (jobError || !job) {
    if (jobError?.code === "23505") return fail(409, "in_progress", "This request is already being processed.");
    console.error("[generate] job insert", jobError);
    return fail(500, "server_error", "Could not start the generation.");
  }

  const { data: reserved, error: reserveError } = await admin.rpc("yuga_reserve_credits", {
    p_user_id: userId,
    p_job_id: job.id,
    p_amount: cost,
  });
  if (reserveError || !reserved) {
    await admin
      .from("generation_jobs")
      .update({ status: "failed", error: "Insufficient credits", finished_at: new Date().toISOString() })
      .eq("id", job.id);
    if (reserveError) console.error("[generate] reserve", reserveError);
    return reserveError
      ? fail(500, "server_error", "Could not reserve credits.", job.id)
      : fail(402, "insufficient_credits", "You don't have enough credits for this generation.", job.id);
  }

  await admin.from("generation_jobs").update({ status: "running", started_at: new Date().toISOString() }).eq("id", job.id);

  const build: BuildInput = {
    universe: input.universe,
    category: input.category,
    options: input.options,
    prompt: input.prompt,
    mode: input.mode,
    inspiredBy,
  };

  try {
    let storagePath: string | null = null;
    let plan: unknown = null;
    let provider = "";
    let model = "";

    if (output === "image") {
      const p = getImageProvider(env);
      const prompt = buildImagePrompt(build);
      const result =
        input.mode === "edit" && sourceImage
          ? await p.edit({ prompt, aspectRatio: input.aspectRatio, sourceImage })
          : await p.generate({ prompt, aspectRatio: input.aspectRatio });
      provider = result.provider;
      model = result.model;
      storagePath = `${userId}/creations/${job.id}.png`;
      const { error: upErr } = await admin.storage
        .from(PRIVATE_BUCKET)
        .upload(storagePath, result.bytes, { contentType: result.mimeType, upsert: false });
      if (upErr) throw new Error(`storage: ${upErr.message}`);
    } else {
      const p = getTextProvider(env);
      const { system, user } = buildDigitalPlanPrompt(build);
      const result = await p.complete({ system, user, json: true, maxOutputTokens: 6000 });
      provider = result.provider;
      model = result.model;
      let parsed: unknown;
      try {
        parsed = JSON.parse(result.text);
      } catch {
        throw new AiProviderError("The AI returned an unreadable plan.", true);
      }
      const checked = productPlanSchema.safeParse(parsed);
      if (!checked.success) throw new AiProviderError("The AI returned an incomplete plan.", true);
      plan = checked.data;
    }

    const title = output === "plan" && plan ? (plan as { title: string }).title.slice(0, 160) : titleFrom(input.prompt);
    const { data: creation, error: cErr } = await admin
      .from("creations")
      .insert({
        user_id: userId,
        project_id: input.projectId ?? null,
        universe: input.universe,
        output,
        category: input.category,
        title,
        prompt: input.prompt,
        options: { ...input.options, aspectRatio: input.aspectRatio, mode: input.mode },
        storage_path: storagePath,
        plan,
        source_creation_id: input.sourceCreationId ?? null,
        source_asset_id: input.sourceAssetId ?? null,
        job_id: job.id,
      })
      .select("id, title, output")
      .single();
    if (cErr || !creation) throw new Error(`creation insert: ${cErr?.message}`);

    await admin
      .from("generation_jobs")
      .update({ status: "succeeded", creation_id: creation.id, provider, model, finished_at: new Date().toISOString() })
      .eq("id", job.id);

    return {
      ok: true,
      status: 200,
      jobId: job.id,
      balance: await balanceOf(admin, userId),
      creation: {
        id: creation.id,
        title: creation.title,
        output: creation.output,
        imageUrl: storagePath ? await signedUrl(admin, storagePath) : undefined,
        plan: plan ?? undefined,
      },
    };
  } catch (err) {
    const message =
      err instanceof AiProviderError || err instanceof AiNotConfiguredError
        ? err.message
        : "Generation failed. Your credits have been refunded.";
    if (!(err instanceof AiProviderError)) console.error("[generate] failure", err);
    await admin
      .from("generation_jobs")
      .update({ status: "failed", error: message.slice(0, 300), finished_at: new Date().toISOString() })
      .eq("id", job.id);
    await admin.rpc("yuga_refund_credits", { p_job_id: job.id });
    const status = err instanceof AiProviderError && err.status === 400 ? 422 : 502;
    return fail(status, "generation_failed", message.includes("refunded") ? message : `${message} Your credits have been refunded.`, job.id);
  }
}
