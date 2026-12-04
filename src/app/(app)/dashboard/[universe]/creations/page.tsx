import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { getUniverse } from "@/config/universes";
import { loadUniversePage, UUID_RE } from "@/lib/universe-page";
import { listCreations, listProjects } from "@/lib/data";
import { CreationTile } from "@/components/app/CreationTile";
import { cn } from "@/lib/cn";

type Props = {
  params: Promise<{ universe: string }>;
  searchParams: Promise<{ q?: string; project?: string; favorites?: string; category?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = getUniverse((await params).universe);
  return { title: u ? `My ${u.name} creations` : "My creations" };
}

/** My Creations — private, universe-scoped view of the shared library. */
export default async function CreationsPage({ params, searchParams }: Props) {
  const { u, supabase } = await loadUniversePage(params, "creations");
  const sp = await searchParams;
  const projectId = sp.project && UUID_RE.test(sp.project) ? sp.project : undefined;
  const favorites = sp.favorites === "1";
  const q = sp.q?.slice(0, 80);
  const [items, projects] = await Promise.all([
    listCreations(supabase, { universe: u.slug, projectId, favorites, q, limit: 120 }),
    listProjects(supabase),
  ]);
  const category = u.workspace.categories.some((c) => c.value === sp.category) ? sp.category : undefined;
  const shown = category ? items.filter((c) => c.category === category) : items;
  const base = `/dashboard/${u.slug}/creations`;
  const project = projects.find((p) => p.id === projectId);
  const link = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    Object.entries({ q, project: projectId, favorites: favorites ? "1" : undefined, category, ...patch }).forEach(([k, v]) => v && p.set(k, v));
    const s = p.toString();
    return s ? `${base}?${s}` : base;
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="eyebrow text-[var(--u-accent)]">My creations</p>
          <h2 className="mt-2 font-display text-4xl font-light text-ivory">{project ? project.name : `Your ${u.name.toLowerCase()} work.`}</h2>
          <p className="mt-2 text-sm text-ivory/60">Private to your account. Also available in your shared library across universes.</p>
        </div>
        <form action={base} role="search" className="relative w-full md:w-72">
          {projectId && <input type="hidden" name="project" value={projectId} />}
          {favorites && <input type="hidden" name="favorites" value="1" />}
          <label htmlFor="creations-q" className="sr-only">
            Search your creations
          </label>
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" />
          <input
            id="creations-q"
            name="q"
            defaultValue={q}
            placeholder="Search titles and briefs"
            className="w-full rounded-full border border-line-strong bg-ink-900 py-2.5 pl-10 pr-4 text-sm text-ivory placeholder:text-mist/60 focus:border-[var(--u-accent)] focus:outline-none"
          />
        </form>
      </div>
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" role="group" aria-label="Filters">
        <Link href={link({ favorites: favorites ? undefined : "1" })} aria-pressed={favorites} className={chip(favorites)}>
          Favourites
        </Link>
        {u.workspace.categories.map((c) => (
          <Link key={c.value} href={link({ category: category === c.value ? undefined : c.value })} aria-pressed={category === c.value} className={chip(category === c.value)}>
            {c.label}
          </Link>
        ))}
      </div>
      <p className="text-sm text-mist" aria-live="polite">
        {shown.length} {shown.length === 1 ? "creation" : "creations"}
        {(q || projectId || favorites || category) && (
          <>
            {" "}·{" "}
            <Link href={base} className="text-ivory/70 hover:text-[var(--u-accent)]">
              clear
            </Link>
          </>
        )}
      </p>
      {shown.length ? (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {shown.map((c) => (
            <li key={c.id}>
              <CreationTile c={c} href={`${base}/${c.id}`} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-[var(--radius-soft)] border border-dashed border-line-strong p-12 text-center">
          <p className="font-display text-3xl font-light text-ivory">No creations yet.</p>
          <p className="mt-2 text-sm text-ivory/60">Everything you generate in {u.name} is saved here automatically.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href={`/dashboard/${u.slug}/create`} className="rounded-full bg-ivory px-5 py-2.5 text-[11px] uppercase tracking-[0.2em] text-void hover:bg-[var(--u-accent)]">
              Create
            </Link>
            <Link href={`/dashboard/${u.slug}/gallery`} className="rounded-full border border-line-strong px-5 py-2.5 text-[11px] uppercase tracking-[0.2em] text-ivory">
              Explore gallery
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function chip(active: boolean) {
  return cn(
    "shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-colors",
    active ? "border-[var(--u-accent)] text-ivory" : "border-line-strong text-ivory/65 hover:text-ivory",
  );
}
