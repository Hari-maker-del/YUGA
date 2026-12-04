"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { markNotificationsRead, updateProfile } from "@/app/(app)/actions";

export function ProfileForm({ name }: { name: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const value = String(new FormData(e.currentTarget).get("display_name") ?? "");
        start(async () => {
          const res = await updateProfile(value);
          setMessage({ ok: res.ok, text: res.ok ? (res.message ?? "Saved.") : res.message });
          if (res.ok) router.refresh();
        });
      }}
      className="space-y-4"
    >
      <label htmlFor="display_name" className="eyebrow">
        Display name
      </label>
      <div className="flex gap-3">
        <input
          id="display_name"
          name="display_name"
          defaultValue={name}
          maxLength={80}
          required
          autoComplete="name"
          className="flex-1 rounded-[var(--radius-soft)] border border-line-strong bg-ink-900 px-3 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
        />
        <button type="submit" disabled={pending} className="rounded-full bg-ivory px-5 text-[11px] uppercase tracking-[0.2em] text-void hover:bg-gold disabled:opacity-50">
          Save
        </button>
      </div>
      <p aria-live="polite" className={message?.ok === false ? "text-xs text-red-300" : "text-xs text-ivory/60"}>
        {message?.text}
      </p>
    </form>
  );
}

export function MarkReadButton() {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await markNotificationsRead();
          router.refresh();
        })
      }
      className="text-xs text-ivory/60 hover:text-gold disabled:opacity-50"
    >
      Mark all as read
    </button>
  );
}
