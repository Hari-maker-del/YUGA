"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { createProject, deleteProject, renameProject } from "@/app/(app)/actions";

const input =
  "w-full rounded-[var(--radius-soft)] border border-line-strong bg-ink-900 px-3 py-2 text-sm text-ivory placeholder:text-mist/60 focus:border-gold focus:outline-none";

export function NewProjectForm({ universe, redirectBase = "/library?project=" }: { universe?: string; redirectBase?: string } = {}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    start(async () => {
      const res = await createProject({
        name: String(form.get("name") ?? ""),
        universe: form.get("scope") === "universe" ? (universe ?? null) : null,
      });
      setMessage(res.ok ? null : res.message);
      if (res.ok) {
        setOpen(false);
        router.push(`${redirectBase}${res.id}`);
      }
    });
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-2 rounded-[var(--radius-soft)] px-3 py-2 text-sm text-ivory/70 hover:bg-ink-800 hover:text-ivory"
      >
        <Plus aria-hidden className="h-4 w-4 text-gold" /> New project
      </button>
    );
  }
  return (
    <form onSubmit={submit} className="space-y-2 px-1">
      <label htmlFor="new-project" className="sr-only">
        Project name
      </label>
      <input id="new-project" name="name" required maxLength={120} placeholder="Project name" autoFocus className={input} />
      {universe && (
        <fieldset className="flex flex-wrap gap-4 text-xs text-ivory/70">
          <legend className="sr-only">Project scope</legend>
          <label className="flex items-center gap-2">
            <input type="radio" name="scope" value="universe" defaultChecked className="accent-[#d6b77a]" /> This universe only
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="scope" value="shared" className="accent-[#d6b77a]" /> Shared across universes
          </label>
        </fieldset>
      )}
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className="rounded-full bg-ivory px-3 py-1.5 text-xs text-void hover:bg-gold disabled:opacity-50">
          {pending ? <Loader2 aria-label="Creating" className="h-3.5 w-3.5 animate-spin" /> : "Create"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="px-3 py-1.5 text-xs text-mist hover:text-ivory">
          Cancel
        </button>
      </div>
      {message && (
        <p role="alert" className="text-xs text-red-300">
          {message}
        </p>
      )}
    </form>
  );
}

export function ProjectHeaderActions({ id, name, afterDeleteHref = "/library" }: { id: string; name: string; afterDeleteHref?: string }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <div className="flex flex-wrap items-center gap-2">
      {editing ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const value = String(new FormData(e.currentTarget).get("name") ?? "");
            start(async () => {
              const res = await renameProject(id, value);
              setMessage(res.ok ? null : res.message);
              if (res.ok) {
                setEditing(false);
                router.refresh();
              }
            });
          }}
          className="flex gap-2"
        >
          <label htmlFor="rename-project" className="sr-only">
            Project name
          </label>
          <input id="rename-project" name="name" defaultValue={name} maxLength={120} required autoFocus className={input} />
          <button type="submit" disabled={pending} className="rounded-full bg-ivory px-3 text-xs text-void hover:bg-gold">
            Save
          </button>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="inline-flex items-center gap-2 rounded-full border border-line-strong px-3 py-1.5 text-xs text-ivory/70 hover:text-ivory"
        >
          <Pencil aria-hidden className="h-3.5 w-3.5" /> Rename
        </button>
      )}
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!window.confirm(`Delete the project "${name}"? Its creations will be kept in your library.`)) return;
          start(async () => {
            const res = await deleteProject(id);
            if (res.ok) {
              router.push(afterDeleteHref);
              router.refresh();
            }
            else setMessage(res.message);
          });
        }}
        className="inline-flex items-center gap-2 rounded-full border border-line-strong px-3 py-1.5 text-xs text-ivory/70 hover:border-red-300 hover:text-red-300"
      >
        <Trash2 aria-hidden className="h-3.5 w-3.5" /> Delete project
      </button>
      {message && (
        <p role="alert" className="w-full text-xs text-red-300">
          {message}
        </p>
      )}
    </div>
  );
}
