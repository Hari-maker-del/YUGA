import { beforeEach, describe, expect, it, vi } from "vitest";
import { contactFormSchema, contactRequestSchema } from "@/lib/contact-schema";
import { handleContactRequest } from "@/lib/contact-handler";
import { deliverEnquiry } from "@/lib/contact-delivery";
import { resetRateLimits } from "@/lib/rate-limit";

const NOW = 1_800_000_000_000;

const valid = {
  fullName: "Test Person",
  email: "test@example.com",
  company: "",
  projectType: "Website Development",
  budget: "Not sure yet",
  description: "We need a premium website for our furniture showroom.",
  contactMethod: "Email",
  phone: "",
};

const request = (overrides: Record<string, unknown> = {}) => ({
  ...valid,
  website: "",
  startedAt: NOW - 30_000,
  ...overrides,
});

const resendEnv = {
  RESEND_API_KEY: "test_key",
  CONTACT_TO_EMAIL: "inbox@example.com",
  CONTACT_FROM_EMAIL: "Site <site@example.com>",
};

const okFetch = () => vi.fn(async () => new Response("{}", { status: 200 })) as unknown as typeof fetch;

describe("contact schema", () => {
  it("accepts a valid enquiry", () => {
    expect(contactFormSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects a short description and bad email", () => {
    const r = contactFormSchema.safeParse({ ...valid, email: "nope", description: "short" });
    expect(r.success).toBe(false);
    const paths = r.success ? [] : r.error.issues.map((i) => i.path[0]);
    expect(paths).toContain("email");
    expect(paths).toContain("description");
  });

  it("requires a phone number when phone contact is preferred", () => {
    const r = contactFormSchema.safeParse({ ...valid, contactMethod: "Phone", phone: "" });
    expect(r.success).toBe(false);
    expect(contactFormSchema.safeParse({ ...valid, contactMethod: "Phone", phone: "+91 98765 43210" }).success).toBe(true);
  });

  it("rejects unknown project types", () => {
    expect(contactRequestSchema.safeParse(request({ projectType: "Crypto" })).success).toBe(false);
  });
});

describe("handleContactRequest", () => {
  beforeEach(() => resetRateLimits());

  it("never fakes success when no delivery channel is configured", async () => {
    const res = await handleContactRequest(request(), { ip: "1.1.1.1", now: NOW, env: {} });
    expect(res.status).toBe(503);
    expect(res.body.ok).toBe(false);
  });

  it("delivers via Resend when configured", async () => {
    const fetchImpl = okFetch();
    const res = await handleContactRequest(request(), { ip: "1.1.1.2", now: NOW, env: resendEnv, fetchImpl });
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(fetchImpl).toHaveBeenCalledOnce();
  });

  it("rejects the honeypot", async () => {
    const res = await handleContactRequest(request({ website: "spam.example" }), {
      ip: "1.1.1.3",
      now: NOW,
      env: resendEnv,
      fetchImpl: okFetch(),
    });
    expect(res.status).toBe(400);
  });

  it("rejects submissions faster than a human could type", async () => {
    const res = await handleContactRequest(request({ startedAt: NOW - 500 }), {
      ip: "1.1.1.4",
      now: NOW,
      env: resendEnv,
      fetchImpl: okFetch(),
    });
    expect(res.status).toBe(400);
  });

  it("returns field errors for invalid input", async () => {
    const res = await handleContactRequest(request({ email: "bad" }), { ip: "1.1.1.5", now: NOW, env: resendEnv });
    expect(res.status).toBe(422);
    expect(res.body.ok === false && res.body.fieldErrors?.email).toBeTruthy();
  });

  it("rate-limits repeated submissions", async () => {
    const opts = { ip: "9.9.9.9", now: NOW, env: resendEnv, fetchImpl: okFetch() };
    for (let i = 0; i < 5; i++) expect((await handleContactRequest(request(), opts)).status).toBe(200);
    expect((await handleContactRequest(request(), opts)).status).toBe(429);
  });

  it("reports delivery failure honestly", async () => {
    const failing = vi.fn(async () => new Response("err", { status: 500 })) as unknown as typeof fetch;
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await handleContactRequest(request(), { ip: "1.1.1.6", now: NOW, env: resendEnv, fetchImpl: failing });
    expect(res.status).toBe(502);
    spy.mockRestore();
  });
});

describe("deliverEnquiry", () => {
  it("escapes HTML in the email body", async () => {
    const fetchImpl = okFetch();
    await deliverEnquiry(
      { ...valid, description: "<script>alert(1)</script> and more text" } as never,
      resendEnv,
      fetchImpl,
    );
    const body = JSON.parse((fetchImpl as unknown as ReturnType<typeof vi.fn>).mock.calls[0][1].body);
    expect(body.html).not.toContain("<script>");
    expect(body.html).toContain("&lt;script&gt;");
    expect(body.reply_to).toBe("test@example.com");
  });
});
