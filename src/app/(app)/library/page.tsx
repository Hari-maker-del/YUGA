import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FolderOpen, Search, Star } from "lucide-react";
import { getUniverse, universes } from "@/config/universes";
import { getCurrentUser } from "@/lib/supabase/server";
import { listCreations, listProjects } from "@/lib/data";
import { CreationTile } from "@/components/app/CreationTile";
import { NewProjectForm, ProjectHeaderActions } from "@/components/app/ProjectControls";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Library" };

type Search = { universe?: string; project?: string; q?: string; favorites?: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function href(base: Search, patch: Partial<Search>) {
  const params = new URLSearchParams();
  const merged = { ...base, ...patch };
  (Object.keys(merged) as (keyof Search)[]).forEach((k) => {
    const v = merged[k];
    if (v) params.set(k, v);
  });
  const s = params.toString();
  return s ? `/library?${s}` : "/library";
}

export default async function LibraryPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) redirect("/login?next=/library");

  const universe = sp.universe && getUniverse(sp.universe) ? sp.universe : undefined;
  const projectId = sp.project && UUID.test(sp.project) ? sp.project : undefined;
  const q = sp.q?.slice(0, 80);
  const favorites = sp.favorites === "1";

  const [projects, creations] = await Promise.all([
    listProjects(supabase),
    listCreations(supabase, { universe, projectId, q, favorites, limit: 120 }),
  ]);
  const activeProject = projects.find((p) => p.id === projectId);
  const filtered = Boolean(universe || projectId || q || favorites);

  return (
    <div className="mx-auto max-w-[1400px]">
      <header className="flex flex-col gap-6 border-b border-line pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow eyebrow-gold">Creative library</p>
          <h1 className="mt-3 font-display text-5xl font-light text-ivory">{activeProject ? activeProject.name : "Everything you've created."}</h1>
          {activeProject && (
            <div className="mt-4">
              <ProjectHeaderActions id={activeProject.id} name={activeProject.name} />
            </div>
          )}
        </div>
        <form action="/library" className="relative w-full md:w-80" role="search">
          {universe && <input type="hidden" name="universe" value={universe} />}
          {projectId && <input type="hidden" name="project" value={projectId} />}
          {favorites && <input type="hidden" name="favorites" value="1" />}
          <label htmlFor="library-q" className="sr-only">
            Search creations
          </label>
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" />
          <input
            id="library-q"
            name="q"
            defaultValue={q}
            placeholder="Search titles and prompts"
            className="w-full rounded-full border border-line-strong bg-ink-900 py-2.5 pl-10 pr-4 text-sm text-ivory placeholder:text-mist/60 focus:border-gold focus:outline-none"
          />
        </form>
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-[220px_1fr]">
        <aside aria-label="Library filters" className="space-y-8">
          <div>
            <p className="eyebrow px-3">Projects</p>
            <ul className="mt-3 space-y-1">
              <li>
                <Link
                  href={href({ ...sp, project: undefined }, {})}
                  className={cn("block rounded-[var(--radius-soft)] px-3 py-2 text-sm", !projectId ? "bg-ink-700 text-ivory" : "text-ivory/60 hover:text-ivory")}
                >
                  All creations
                </Link>
              </li>
              {projects.map((p) => (
                <li key={p.id}>
                  <Link
                    href={href(sp, { project: p.id })}
                    className={cn(
                      "flex items-center gap-2 rounded-[var(--radius-soft)] px-3 py-2 text-sm",
                      p.id === projectId ? "bg-ink-700 text-ivory" : "text-ivory/60 hover:text-ivory",
                    )}
                  >
                    <FolderOpen aria-hidden className="h-3.5 w-3.5 shrink-0 text-gold" strokeWidth={1.5} />
                    <span className="truncate">{p.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-2">
              <NewProjectForm />
            </div>
          </div>
          <div>
            <p className="eyebrow px-3">Filter</p>
            <ul className="mt-3 flex flex-wrap gap-2 px-1 lg:flex-col lg:gap-1">
              <li>
                <Link
                  href={href(sp, { favorites: favorites ? undefined : "1" })}
                  aria-pressed={favorites}
                  className={cn("flex items-center gap-2 rounded-full px-3 py-1.5 text-sm lg:rounded-[var(--radius-soft)]", favorites ? "bg-ink-700 text-gold" : "text-ivory/60 hover:text-ivory")}
                >
                  <Star aria-hidden className="h-3.5 w-3.5" strokeWidth={1.5} /> Favourites
                </Link>
              </li>
              {universes.map((u) => (
                <li key={u.slug}>
                  <Link
                    href={href(sp, { universe: universe === u.slug ? undefined : u.slug })}
                    aria-pressed={universe === u.slug}
                    className={cn(
                      "block rounded-full px-3 py-1.5 text-sm lg:rounded-[var(--radius-soft)]",
                      universe === u.slug ? "bg-ink-700 text-gold" : "text-ivory/60 hover:text-ivory",
                    )}
                  >
                    {u.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <section aria-label="Creations">
          <p className="text-sm text-mist" aria-live="polite">
            {creations.length} {creations.length === 1 ? "creation" : "creations"}
            {filtered && (
              <>
                {" "}
                ·{" "}
                <Link href={activeProject ? `/library?project=${activeProject.id}` : "/library"} className="text-ivory/70 hover:text-gold">
                  clear filters
                </Link>
              </>
            )}
          </p>
          {creations.length ? (
            <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
              {creations.map((c) => (
                <li key={c.id}>
                  <CreationTile c={c} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5 rounded-[var(--radius-soft)] border border-dashed border-line-strong p-12 text-center">
              <p className="font-display text-3xl font-light text-ivory">{filtered ? "Nothing matches." : "Nothing here yet."}</p>
              <p className="mt-3 text-sm text-ivory/60">
                {filtered ? "Try a different filter or search." : "Creations you generate in any universe are saved here automatically."}
              </p>
              <Link href={universe ? `/dashboard/${universe}/create` : "/dashboard"} className="mt-6 inline-block text-sm text-ivory underline decoration-gold/50 underline-offset-4">
                Choose a universe
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
