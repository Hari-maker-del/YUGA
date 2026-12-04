"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Pencil, Star, Trash2 } from "lucide-react";
import { deleteCreation, moveCreation, renameCreation, setFavorite } from "@/app/(app)/actions";
import { cn } from "@/lib/cn";

const pill =
  "inline-flex items-center gap-2 rounded-full border border-line-strong px-3 py-1.5 text-xs text-ivory/80 transition-colors hover:border-gold hover:text-gold disabled:opacity-50";

export function CreationActions({
  id,
  title,
  favorite,
  projectId,
  projects,
  afterDeleteHref = "/library",
}: {
  id: string;
  title: string;
  favorite: boolean;
  projectId: string | null;
  projects: { id: string; name: string }[];
  afterDeleteHref?: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const run = (fn: () => Promise<{ ok: boolean; message?: string }>, after?: () => void) =>
    start(async () => {
      const res = await fn();
      setMessage(res.ok ? (res.message ?? null) : (res.message ?? "Something went wrong."));
      if (res.ok) {
        after?.();
        router.refresh();
      }
    });

  return (
    <div className="space-y-4">
      {editing ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const value = String(new FormData(e.currentTarget).get("title") ?? "");
            run(() => renameCreation(id, value), () => setEditing(false));
          }}
          className="flex gap-2"
        >
          <label htmlFor="creation-title" className="sr-only">
            Title
          </label>
          <input
            id="creation-title"
            name="title"
            defaultValue={title}
            maxLength={160}
            required
            autoFocus
            className="flex-1 rounded-[var(--radius-soft)] border border-line-strong bg-ink-900 px-3 py-2 text-sm text-ivory focus:border-gold focus:outline-none"
          />
          <button type="submit" disabled={pending} className="rounded-full bg-ivory px-4 text-xs text-void hover:bg-gold">
            Save
          </button>
        </form>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={pill} onClick={() => setEditing(true)}>
            <Pencil aria-hidden className="h-3.5 w-3.5" /> Rename
          </button>
          <button
            type="button"
            className={cn(pill, favorite && "border-gold text-gold")}
            aria-pressed={favorite}
            disabled={pending}
            onClick={() => run(() => setFavorite(id, !favorite))}
          >
            <Star aria-hidden className={cn("h-3.5 w-3.5", favorite && "fill-gold")} /> {favorite ? "Favourite" : "Add to favourites"}
          </button>
          <button
            type="button"
            className={cn(pill, "hover:border-red-300 hover:text-red-300")}
            disabled={pending}
            onClick={() => {
              if (!window.confirm("Delete this creation permanently? This cannot be undone.")) return;
              run(() => deleteCreation(id), () => router.push(afterDeleteHref));
            }}
          >
            <Trash2 aria-hidden className="h-3.5 w-3.5" /> Delete
          </button>
        </div>
      )}

      <div>
        <label htmlFor="creation-project" className="eyebrow">
          Project
        </label>
        <select
          id="creation-project"
          defaultValue={projectId ?? ""}
          disabled={pending}
          onChange={(e) => run(() => moveCreation(id, e.target.value || null))}
          className="mt-2 w-full rounded-[var(--radius-soft)] border border-line-strong bg-ink-900 px-3 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
        >
          <option value="">Unsorted</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      <p aria-live="polite" className="min-h-5 text-xs text-ivory/60">
        {message}
      </p>
    </div>
  );
}
