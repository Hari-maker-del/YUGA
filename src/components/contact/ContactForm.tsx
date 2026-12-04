"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import {
  budgetRanges,
  contactFormSchema,
  contactMethods,
  projectTypes,
  type ContactInput,
} from "@/lib/contact-schema";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { ease } from "@/lib/motion";

type Status =
  | { state: "idle" }
  | { state: "submitting" }
  | { state: "success"; message: string }
  | { state: "error"; message: string };

const inputBase =
  "peer block w-full border-0 border-b border-line-strong bg-transparent px-0 pb-3 pt-2 text-[16px] text-ivory placeholder:text-mist/60 transition-colors duration-500 focus:border-gold focus:outline-none focus:ring-0 aria-[invalid=true]:border-red-400/70";

function Field({
  id,
  label,
  error,
  hint,
  optional,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="eyebrow flex items-baseline justify-between">
        <span>{label}</span>
        {optional && <span className="normal-case tracking-normal text-mist/70">Optional</span>}
      </label>
      <div className="mt-3">{children}</div>
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-2 text-xs text-mist">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 flex items-center gap-2 text-xs text-red-300">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}

export function ContactForm() {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const startedAt = useRef<number>(0);
  const honeypot = useRef<HTMLInputElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    setValue,
    formState: { errors },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactFormSchema),
    mode: "onTouched",
    defaultValues: {
      fullName: "",
      email: "",
      company: "",
      description: "",
      phone: "",
      contactMethod: "Email",
    },
  });

  // Pre-select the project type when arriving from a service ("?type=…").
  useEffect(() => {
    const type = new URLSearchParams(window.location.search).get("type");
    const match = projectTypes.find((t) => t === type);
    if (match) setValue("projectType", match);
  }, [setValue]);

  const method = useWatch({ control, name: "contactMethod" });
  const description = useWatch({ control, name: "description" }) ?? "";
  const needsPhone = method === "Phone" || method === "WhatsApp";

  const onFocusForm = () => {
    if (!startedAt.current) startedAt.current = Date.now();
  };

  const onSubmit = async (values: ContactInput) => {
    setStatus({ state: "submitting" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          website: honeypot.current?.value ?? "",
          startedAt: startedAt.current,
        }),
      });
      const data = (await res.json().catch(() => null)) as
        | { ok: boolean; message: string; fieldErrors?: Record<string, string> }
        | null;

      if (res.ok && data?.ok) {
        setStatus({ state: "success", message: data.message });
        reset();
        startedAt.current = 0;
      } else {
        if (data?.fieldErrors) {
          for (const [k, v] of Object.entries(data.fieldErrors)) {
            setError(k as keyof ContactInput, { message: v });
          }
        }
        setStatus({
          state: "error",
          message: data?.message ?? "Something went wrong while sending. Please try again.",
        });
      }
    } catch {
      setStatus({
        state: "error",
        message: "We couldn't reach the server. Please check your connection and try again.",
      });
    }
    requestAnimationFrame(() => statusRef.current?.focus());
  };

  const describedBy = (name: keyof ContactInput, hint = false) =>
    errors[name] ? `${id(name)}-error` : hint ? `${id(name)}-hint` : undefined;

  if (status.state === "success") {
    return (
      <motion.div
        ref={statusRef}
        tabIndex={-1}
        role="status"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: ease.cinematic }}
        className="flex min-h-[420px] flex-col items-start justify-center outline-none"
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold text-gold">
          <Check className="h-6 w-6" strokeWidth={1.4} aria-hidden />
        </span>
        <h2 className="mt-8 font-display text-5xl font-light text-ivory">Message received.</h2>
        <p className="mt-4 max-w-md text-ivory/70">{status.message}</p>
        <button
          type="button"
          onClick={() => setStatus({ state: "idle" })}
          className="mt-10 border-b border-gold/40 pb-1 text-sm text-ivory transition-colors hover:border-gold hover:text-gold"
        >
          Send another enquiry
        </button>
      </motion.div>
    );
  }

  const submitting = status.state === "submitting";

  return (
    <form
      noValidate
      onSubmit={(e) => void handleSubmit(onSubmit)(e)}
      onFocusCapture={onFocusForm}
      aria-describedby={status.state === "error" ? `${uid}-status` : undefined}
      className="space-y-10"
    >
      {/* Honeypot — hidden from people and assistive tech, tempting to bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={id("website")}>Website</label>
        <input ref={honeypot} id={id("website")} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-10 sm:grid-cols-2">
        <Field id={id("fullName")} label="Full name" error={errors.fullName?.message}>
          <input
            id={id("fullName")}
            type="text"
            autoComplete="name"
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={describedBy("fullName")}
            className={inputBase}
            {...register("fullName")}
          />
        </Field>
        <Field id={id("email")} label="Email" error={errors.email?.message}>
          <input
            id={id("email")}
            type="email"
            inputMode="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describedBy("email")}
            className={inputBase}
            {...register("email")}
          />
        </Field>
      </div>

      <div className="grid gap-10 sm:grid-cols-2">
        <Field id={id("company")} label="Company name" optional error={errors.company?.message}>
          <input
            id={id("company")}
            type="text"
            autoComplete="organization"
            aria-invalid={Boolean(errors.company)}
            aria-describedby={describedBy("company")}
            className={inputBase}
            {...register("company")}
          />
        </Field>
        <Field id={id("projectType")} label="Project type" error={errors.projectType?.message}>
          <select
            id={id("projectType")}
            defaultValue=""
            aria-invalid={Boolean(errors.projectType)}
            aria-describedby={describedBy("projectType")}
            className={cn(inputBase, "appearance-none bg-[length:12px] bg-[right_center] bg-no-repeat")}
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12' fill='none' stroke='%23D6B77A'><path d='M2 4.5l4 3 4-3'/></svg>\")",
            }}
            {...register("projectType")}
          >
            <option value="" disabled className="bg-ink-800">
              Select a project type
            </option>
            {projectTypes.map((t) => (
              <option key={t} value={t} className="bg-ink-800">
                {t}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <fieldset>
        <legend className="eyebrow">Estimated budget</legend>
        <div className="mt-4 flex flex-wrap gap-2" aria-describedby={describedBy("budget")}>
          {budgetRanges.map((b) => (
            <label key={b} className="cursor-pointer">
              <input type="radio" value={b} className="peer sr-only" {...register("budget")} />
              <span className="inline-flex h-11 items-center rounded-full border border-line-strong px-4 text-[13px] text-ivory/75 transition-colors duration-300 peer-checked:border-gold peer-checked:bg-gold peer-checked:text-void peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-gold hover:border-ivory">
                {b}
              </span>
            </label>
          ))}
        </div>
        {errors.budget && (
          <p id={`${id("budget")}-error`} role="alert" className="mt-3 flex items-center gap-2 text-xs text-red-300">
            <AlertCircle className="h-3.5 w-3.5" aria-hidden />
            {errors.budget.message}
          </p>
        )}
      </fieldset>

      <Field
        id={id("description")}
        label="Project description"
        error={errors.description?.message}
        hint={`${description.length} / 5000 — goals, audience, timeline, anything that matters.`}
      >
        <textarea
          id={id("description")}
          rows={5}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={describedBy("description", true)}
          className={cn(inputBase, "resize-y leading-relaxed")}
          {...register("description")}
        />
      </Field>

      <fieldset>
        <legend className="eyebrow">Preferred contact method</legend>
        <div className="mt-4 flex flex-wrap gap-2">
          {contactMethods.map((m) => (
            <label key={m} className="cursor-pointer">
              <input type="radio" value={m} className="peer sr-only" {...register("contactMethod")} />
              <span className="inline-flex h-11 items-center rounded-full border border-line-strong px-4 text-[13px] text-ivory/75 transition-colors duration-300 peer-checked:border-ivory peer-checked:text-ivory peer-checked:[box-shadow:inset_0_0_0_1px_var(--color-ivory)] peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-gold hover:border-ivory">
                {m}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <AnimatePresence initial={false}>
        {needsPhone && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.5, ease: ease.cinematic }}
            className="overflow-hidden"
          >
            <Field id={id("phone")} label="Phone number" error={errors.phone?.message}>
              <input
                id={id("phone")}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={describedBy("phone")}
                className={inputBase}
                {...register("phone")}
              />
            </Field>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col gap-6 border-t border-line pt-10 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-xs leading-relaxed text-mist">
          We use your details only to respond to this enquiry. See our{" "}
          <Link href="/privacy" className="underline decoration-gold/50 underline-offset-4 hover:text-ivory">
            Privacy Policy
          </Link>
          .
        </p>
        <Button type="submit" size="lg" icon={!submitting} disabled={submitting} aria-busy={submitting}>
          {submitting ? (
            <span className="flex items-center gap-3">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              Sending
            </span>
          ) : (
            "Send Enquiry"
          )}
        </Button>
      </div>

      <div ref={statusRef} tabIndex={-1} id={`${uid}-status`} aria-live="assertive" className="outline-none">
        {status.state === "error" && (
          <p className="flex items-start gap-3 rounded-[var(--radius-soft)] border border-red-400/30 bg-red-400/5 p-4 text-sm text-red-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            {status.message}
          </p>
        )}
      </div>
    </form>
  );
}
