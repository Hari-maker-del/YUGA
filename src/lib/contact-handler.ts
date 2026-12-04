import "server-only";
import { contactRequestSchema, MIN_FILL_TIME_MS } from "./contact-schema";
import { deliverEnquiry } from "./contact-delivery";
import { rateLimit } from "./rate-limit";

export type ContactResponseBody =
  | { ok: true; message: string }
  | { ok: false; message: string; code: string; fieldErrors?: Record<string, string> };

type Options = {
  ip: string;
  now?: number;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
};

/** Framework-independent contact handler (easy to unit test). */
export async function handleContactRequest(
  body: unknown,
  { ip, now = Date.now(), env = process.env, fetchImpl = fetch }: Options,
): Promise<{ status: number; body: ContactResponseBody }> {
  const limit = rateLimit(`contact:${ip}`, 5, 10 * 60 * 1000, now);
  if (!limit.allowed) {
    return {
      status: 429,
      body: { ok: false, code: "rate_limited", message: "Too many enquiries in a short time. Please try again later." },
    };
  }

  const parsed = contactRequestSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    // Spam-guard failures are reported generically.
    if (fieldErrors.website || fieldErrors.startedAt) {
      return { status: 400, body: { ok: false, code: "rejected", message: "Your enquiry could not be accepted." } };
    }
    return {
      status: 422,
      body: { ok: false, code: "invalid", message: "Please check the highlighted fields.", fieldErrors },
    };
  }

  const { website, startedAt, ...data } = parsed.data;
  void website;
  if (now - startedAt < MIN_FILL_TIME_MS || startedAt > now + 60_000) {
    return { status: 400, body: { ok: false, code: "rejected", message: "Your enquiry could not be accepted." } };
  }

  const result = await deliverEnquiry(data, env, fetchImpl);
  if (result.ok) {
    return {
      status: 200,
      body: { ok: true, message: "Thank you — your enquiry has reached us. We will be in touch shortly." },
    };
  }
  if (result.reason === "not_configured") {
    return {
      status: 503,
      body: {
        ok: false,
        code: "not_configured",
        message:
          "Our enquiry service is not connected yet, so this message was not sent. Please try again later.",
      },
    };
  }
  return {
    status: 502,
    body: {
      ok: false,
      code: "delivery_failed",
      message: "We could not deliver your enquiry just now. Please try again in a few minutes.",
    },
  };
}
