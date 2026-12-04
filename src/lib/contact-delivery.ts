import "server-only";
import type { ContactInput } from "./contact-schema";

export type DeliveryResult =
  | { ok: true; channels: string[] }
  | { ok: false; reason: "not_configured" | "delivery_failed"; detail?: string };

type Env = Record<string, string | undefined>;

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function deliveryChannels(env: Env = process.env) {
  return {
    resend: Boolean(env.RESEND_API_KEY && env.CONTACT_TO_EMAIL && env.CONTACT_FROM_EMAIL),
    supabase: Boolean((env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL) && env.SUPABASE_SERVICE_ROLE_KEY),
  };
}

function formatRows(data: ContactInput) {
  return [
    ["Name", data.fullName],
    ["Email", data.email],
    ["Company", data.company || "—"],
    ["Project type", data.projectType],
    ["Estimated budget", data.budget],
    ["Preferred contact", data.contactMethod],
    ["Phone", data.phone || "—"],
  ] as const;
}

async function sendWithResend(data: ContactInput, env: Env, fetchImpl: typeof fetch) {
  const rows = formatRows(data);
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nProject description:\n${data.description}`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;color:#111">
      <h2 style="font-weight:400">New project enquiry — YUGA</h2>
      <table cellpadding="6" style="border-collapse:collapse">
        ${rows.map(([k, v]) => `<tr><td style="color:#777">${k}</td><td>${escapeHtml(v)}</td></tr>`).join("")}
      </table>
      <h3 style="font-weight:400;margin-top:24px">Project description</h3>
      <p style="white-space:pre-wrap">${escapeHtml(data.description)}</p>
    </div>`;

  const res = await fetchImpl("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.CONTACT_FROM_EMAIL,
      to: env.CONTACT_TO_EMAIL!.split(",").map((s) => s.trim()),
      reply_to: data.email,
      subject: `New enquiry: ${data.projectType} — ${data.fullName}`,
      text,
      html,
    }),
  });
  if (!res.ok) throw new Error(`Resend responded ${res.status}`);
}

async function storeInSupabase(data: ContactInput, env: Env, fetchImpl: typeof fetch) {
  const base = (env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL)!;
  const url = `${base.replace(/\/+$/, "")}/rest/v1/enquiries`;
  const res = await fetchImpl(url, {
    method: "POST",
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY!,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({
      full_name: data.fullName,
      email: data.email,
      company: data.company || null,
      project_type: data.projectType,
      budget: data.budget,
      description: data.description,
      contact_method: data.contactMethod,
      phone: data.phone || null,
    }),
  });
  if (!res.ok) throw new Error(`Supabase responded ${res.status}`);
}

/**
 * Delivers an enquiry through every configured channel. Succeeds if at least
 * one channel accepted it; never pretends success when none is configured.
 */
export async function deliverEnquiry(
  data: ContactInput,
  env: Env = process.env,
  fetchImpl: typeof fetch = fetch,
): Promise<DeliveryResult> {
  const channels = deliveryChannels(env);
  if (!channels.resend && !channels.supabase) return { ok: false, reason: "not_configured" };

  const attempts: Promise<string>[] = [];
  if (channels.resend) attempts.push(sendWithResend(data, env, fetchImpl).then(() => "email"));
  if (channels.supabase) attempts.push(storeInSupabase(data, env, fetchImpl).then(() => "database"));

  const results = await Promise.allSettled(attempts);
  const delivered = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
  const failures = results.flatMap((r) => (r.status === "rejected" ? [String(r.reason)] : []));
  if (failures.length) console.error("[contact] delivery failure:", failures.join("; "));

  return delivered.length
    ? { ok: true, channels: delivered }
    : { ok: false, reason: "delivery_failed", detail: failures.join("; ") };
}
