"use client";

import { useState, useTransition, type FormEvent } from "react";
import { getUniverse, type UniverseSlug } from "@/config/universes";
import { saveUniverseSettings } from "@/app/(app)/actions";

const control =
  "mt-2 w-full rounded-[var(--radius-soft)] border border-line-strong bg-ink-900 px-3 py-2.5 text-sm text-ivory focus:border-[var(--u-accent)] focus:outline-none";

export function UniverseSettingsForm({
  universe,
  projects,
  initial,
}: {
  universe: UniverseSlug;
  projects: { id: string; name: string }[];
  initial: { default_category: string | null; default_aspect: string | null; default_project_id: string | null; preferences: Record<string, string> };
}) {
  const u = getUniverse(universe)!;
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const selects = u.workspace.fields.filter((f) => f.kind === "select");

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const preferences: Record<string, string> = {};
    selects.forEach((f) => {
      const v = String(form.get(`pref-${f.id}`) ?? "");
      if (v) preferences[f.id] = v;
    });
    start(async () => {
      const res = await saveUniverseSettings(universe, {
        defaultCategory: String(form.get("defaultCategory") || "") || null,
        defaultAspect: String(form.get("defaultAspect") || "") || null,
        defaultProjectId: String(form.get("defaultProjectId") || "") || null,
        preferences,
      });
      setMessage({ ok: res.ok, text: res.ok ? (res.message ?? "Saved.") : res.message });
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-10">
      <fieldset className="grid gap-6 md:grid-cols-3">
        <legend className="eyebrow mb-4 text-[var(--u-accent)]">Defaults for Create and Editor</legend>
        <div>
          <label htmlFor="defaultCategory" className="eyebrow">
            Default {u.workspace.categoryLabel.toLowerCase()}
          </label>
          <select id="defaultCategory" name="defaultCategory" defaultValue={initial.default_category ?? ""} className={control}>
            <option value="">First in list</option>
            {u.workspace.categories.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        {u.workspace.output === "image" && (
          <div>
            <label htmlFor="defaultAspect" className="eyebrow">
              Default format
            </label>
            <select id="defaultAspect" name="defaultAspect" defaultValue={initial.default_aspect ?? ""} className={control}>
              <option value="">Universe default</option>
              {["1:1", "3:4", "4:3", "16:9"].map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label htmlFor="defaultProjectId" className="eyebrow">
            Save new work to
          </label>
          <select id="defaultProjectId" name="defaultProjectId" defaultValue={initial.default_project_id ?? ""} className={control}>
            <option value="">Unsorted</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </fieldset>

      <fieldset className="grid gap-6 md:grid-cols-3">
        <legend className="eyebrow mb-4 text-[var(--u-accent)]">Preferred {u.name.toLowerCase()} direction</legend>
        {selects.map((f) => (
          <div key={f.id}>
            <label htmlFor={`pref-${f.id}`} className="eyebrow">
              {f.label}
            </label>
            <select id={`pref-${f.id}`} name={`pref-${f.id}`} defaultValue={initial.preferences[f.id] ?? ""} className={control}>
              <option value="">No preference</option>
              {f.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        ))}
      </fieldset>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-ivory px-6 py-3 text-[11px] uppercase tracking-[0.2em] text-void transition-colors hover:bg-[var(--u-accent)] disabled:opacity-50"
        >
          {pending ? "Saving…" : "Save settings"}
        </button>
        <p aria-live="polite" className={message?.ok === false ? "text-sm text-red-300" : "text-sm text-ivory/70"}>
          {message?.text}
        </p>
      </div>
    </form>
  );
}
