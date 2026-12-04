"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import { safeNext } from "@/lib/safe-redirect";
import { Button } from "@/components/ui/Button";

type Mode = "login" | "signup" | "forgot" | "reset";

const inputCls =
  "block w-full border-0 border-b border-line-strong bg-transparent px-0 pb-3 pt-2 text-[16px] text-ivory placeholder:text-mist/60 transition-colors focus:border-gold focus:outline-none focus:ring-0";

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="eyebrow">
        {label}
      </label>
      <div className="mt-3">{children}</div>
    </div>
  );
}

const copy: Record<Mode, { title: string; lede: string; submit: string }> = {
  login: { title: "Welcome back.", lede: "Sign in to continue creating across your universes.", submit: "Sign in" },
  signup: { title: "Enter your universe.", lede: "One account opens all five universes.", submit: "Create account" },
  forgot: { title: "Reset your password.", lede: "We'll email you a secure link to choose a new one.", submit: "Send reset link" },
  reset: { title: "Choose a new password.", lede: "Use at least 8 characters.", submit: "Update password" },
};

const friendly = (message: string) => {
  if (/invalid login credentials/i.test(message)) return "The email or password is incorrect.";
  if (/email not confirmed/i.test(message)) return "Please confirm your email address first — check your inbox.";
  if (/already registered|already exists/i.test(message)) return "An account with this email already exists. Try signing in.";
  if (/rate limit|too many/i.test(message)) return "Too many attempts. Please wait a minute and try again.";
  if (/password/i.test(message) && /weak|short|least/i.test(message)) return "Please choose a stronger password (at least 8 characters).";
  return message || "Something went wrong. Please try again.";
};

export function AuthForm({ mode, next, notice }: { mode: Mode; next?: string; notice?: string }) {
  const router = useRouter();
  const supabase = getSupabaseBrowserClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const destination = safeNext(next);
  const c = copy[mode];

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabase) return;
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    setBusy(true);
    setError(null);
    setSuccess(null);
    const origin = window.location.origin;
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.replace(destination);
        router.refresh();
        return;
      }
      if (mode === "signup") {
        if (password.length < 8) throw new Error("Please choose a stronger password (at least 8 characters).");
        if (!form.get("terms")) throw new Error("Please accept the Terms of Service and Privacy Policy.");
        const name = String(form.get("name") ?? "").trim().slice(0, 80);
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { name }, emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(destination)}` },
        });
        if (error) throw error;
        if (data.session) {
          router.replace(destination);
          router.refresh();
          return;
        }
        setSuccess("Account created. Check your email to confirm your address, then sign in.");
        return;
      }
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${origin}/auth/callback?next=/reset-password`,
        });
        if (error) throw error;
        // Same message whether or not the account exists (no account enumeration).
        setSuccess("If an account exists for that email, a reset link is on its way.");
        return;
      }
      if (mode === "reset") {
        if (password.length < 8) throw new Error("Please choose a stronger password (at least 8 characters).");
        if (password !== String(form.get("confirm") ?? "")) throw new Error("The passwords don't match.");
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        setSuccess("Your password has been updated.");
        setTimeout(() => router.replace("/dashboard"), 900);
      }
    } catch (err) {
      setError(friendly(err instanceof Error ? err.message : String(err)));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <p className="eyebrow eyebrow-gold">YUGA account</p>
      <h1 className="mt-5 font-display text-5xl font-light leading-tight text-ivory">{c.title}</h1>
      <p className="mt-4 text-ivory/65">{c.lede}</p>

      {!supabase ? (
        <p role="alert" className="mt-10 flex gap-3 rounded-[var(--radius-soft)] border border-gold/30 bg-gold/5 p-4 text-sm text-ivory/80">
          <AlertCircle aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
          Accounts are not configured on this deployment yet.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="mt-10 space-y-8" noValidate={false}>
          {notice && (
            <p role="status" className="rounded-[var(--radius-soft)] border border-line-strong p-4 text-sm text-ivory/80">
              {notice}
            </p>
          )}
          {mode === "signup" && (
            <Field id="name" label="Your name">
              <input id="name" name="name" autoComplete="name" required maxLength={80} className={inputCls} />
            </Field>
          )}
          {mode !== "reset" && (
            <Field id="email" label="Email">
              <input id="email" name="email" type="email" inputMode="email" autoComplete="email" required className={inputCls} />
            </Field>
          )}
          {mode !== "forgot" && (
            <Field id="password" label={mode === "reset" ? "New password" : "Password"}>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                required
                minLength={mode === "login" ? 1 : 8}
                className={inputCls}
              />
            </Field>
          )}
          {mode === "reset" && (
            <Field id="confirm" label="Confirm new password">
              <input id="confirm" name="confirm" type="password" autoComplete="new-password" required minLength={8} className={inputCls} />
            </Field>
          )}
          {mode === "signup" && (
            <label className="flex items-start gap-3 text-sm text-ivory/70">
              <input name="terms" type="checkbox" required className="mt-1 h-4 w-4 accent-[#d6b77a]" />
              <span>
                I agree to the{" "}
                <Link href="/terms" className="text-ivory underline decoration-gold/50 underline-offset-4">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="text-ivory underline decoration-gold/50 underline-offset-4">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
          )}

          <div aria-live="polite">
            {error && (
              <p role="alert" className="flex gap-3 text-sm text-red-300">
                <AlertCircle aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </p>
            )}
            {success && (
              <p role="status" className="flex gap-3 text-sm text-ivory">
                <CheckCircle2 aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                {success}
              </p>
            )}
          </div>

          <Button type="submit" size="lg" disabled={busy || (mode !== "reset" && Boolean(success))} className="w-full" aria-busy={busy}>
            {busy ? (
              <span className="flex items-center gap-3">
                <Loader2 aria-hidden className="h-4 w-4 animate-spin" />
                Please wait
              </span>
            ) : (
              c.submit
            )}
          </Button>
        </form>
      )}

      <div className="mt-10 flex flex-col gap-3 text-sm text-ivory/65">
        {mode === "login" && (
          <>
            <Link href="/forgot-password" className="hover:text-gold">
              Forgot your password?
            </Link>
            <p>
              New to YUGA?{" "}
              <Link href={`/signup${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="text-ivory underline decoration-gold/50 underline-offset-4">
                Create an account
              </Link>
            </p>
          </>
        )}
        {mode === "signup" && (
          <p>
            Already have an account?{" "}
            <Link href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="text-ivory underline decoration-gold/50 underline-offset-4">
              Sign in
            </Link>
          </p>
        )}
        {mode === "forgot" && (
          <Link href="/login" className="hover:text-gold">
            ← Back to sign in
          </Link>
        )}
      </div>
    </div>
  );
}
