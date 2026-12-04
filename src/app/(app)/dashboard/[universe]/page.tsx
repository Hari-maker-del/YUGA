import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Sparkles, Telescope, PenTool } from "lucide-react";
import { getUniverse } from "@/config/universes";
import { galleryFor } from "@/config/gallery";
import { loadUniversePage } from "@/lib/universe-page";
import { countCreations, galleryCounts, listCreations, listGalleryFavoriteIds, listJobs, listProjects } from "@/lib/data";
import { GalleryArt } from "@/components/gallery/GalleryArt";
import { GalleryCard } from "@/components/gallery/GalleryCard";
import { CreationTile } from "@/components/app/CreationTile";
import { ConfigNotice } from "@/components/app/ConfigNotice";

type Props = { params: Promise<{ universe: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = getUniverse((await params).universe);
  return { title: u ? `${u.name} Dashboard` : "Dashboard" };
}

export default async function UniverseOverview({ params }: Props) {
  const { u, supabase } = await loadUniversePage(params);
  const designs = galleryFor(u.slug);
  const hero = designs.find((d) => d.featured) ?? designs[0];
  const [recent, total, projects, jobs, favIds, counts] = await Promise.all([
    listCreations(supabase, { universe: u.slug, limit: 4 }),
    countCreations(supabase, u.slug),
    listProjects(supabase),
    listJobs(supabase, 50, u.slug),
    listGalleryFavoriteIds(supabase, u.slug),
    galleryCounts(supabase, u.slug),
  ]);
  const universeProjects = projects.filter((p) => !p.universe || p.universe === u.slug);
  const featured = designs.filter((d) => d.featured).slice(0, 3);
  const base = `/dashboard/${u.slug}`;
  const stats = [
    { label: "Creations", value: String(total), href: `${base}/creations` },
    { label: "Projects", value: String(universeProjects.length), href: `${base}/projects` },
    { label: "Favourites", value: String(favIds.size), href: `${base}/favourites` },
    { label: "Generations", value: String(jobs.length), href: `${base}/history` },
  ];

  return (
    <div className="space-y-12">
      {/* Hero: universe identity + primary actions */}
      <section className="grid overflow-hidden rounded-[var(--radius-soft)] border border-line bg-ink-900 lg:grid-cols-2">
        <div className="flex flex-col justify-center p-8 md:p-10">
          <p className="eyebrow text-[var(--u-accent)]">{u.identity.mood}</p>
          <h2 className="mt-4 font-display text-4xl font-light leading-tight text-ivory md:text-5xl">{u.headline}</h2>
          <p className="mt-4 max-w-lg text-ivory/65">{u.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`${base}/create`} className="inline-flex items-center gap-2 rounded-full bg-ivory px-5 py-3 text-[11px] uppercase tracking-[0.2em] text-void transition-colors hover:bg-[var(--u-accent)]">
              <Sparkles aria-hidden className="h-4 w-4" strokeWidth={1.5} /> Create from scratch
            </Link>
            <Link href={`${base}/gallery`} className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-3 text-[11px] uppercase tracking-[0.2em] text-ivory hover:border-[var(--u-accent)]">
              <Telescope aria-hidden className="h-4 w-4" strokeWidth={1.5} /> Explore gallery
            </Link>
            <Link href={`${base}/editor`} className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-3 text-[11px] uppercase tracking-[0.2em] text-ivory hover:border-[var(--u-accent)]">
              <PenTool aria-hidden className="h-4 w-4" strokeWidth={1.5} /> Open editor
            </Link>
          </div>
        </div>
        {hero && (
          <Link href={`${base}/gallery/${hero.id}`} className="relative block min-h-[260px] overflow-hidden" aria-label={`Featured: ${hero.title}`}>
            <GalleryArt universe={u.slug} category={hero.category} palette={hero.palette} title={hero.title} />
            <span className="absolute bottom-4 left-4 rounded-full bg-void/75 px-3 py-1.5 text-xs text-ivory backdrop-blur">
              Featured · {hero.title}
            </span>
          </Link>
        )}
      </section>

      <ConfigNotice output={u.workspace.output} />

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-soft)] border border-line bg-line md:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="bg-ink-900 p-5 transition-colors hover:bg-ink-800">
            <dt className="eyebrow">{s.label}</dt>
            <dd className="mt-2 font-display text-3xl tabular-nums text-ivory">{s.value}</dd>
          </Link>
        ))}
      </dl>

      <section aria-labelledby="ov-featured">
        <div className="flex items-baseline justify-between">
          <h2 id="ov-featured" className="eyebrow">
            Featured in the gallery
          </h2>
          <Link href={`${base}/gallery`} className="text-xs text-ivory/60 hover:text-[var(--u-accent)]">
            Explore all →
          </Link>
        </div>
        <ul className="mt-5 grid gap-5 md:grid-cols-3">
          {featured.map((d) => (
            <li key={d.id}>
              <GalleryCard d={d} favorite={favIds.has(d.id)} count={counts.get(d.id)} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="ov-recent">
        <div className="flex items-baseline justify-between">
          <h2 id="ov-recent" className="eyebrow">
            Your recent {u.name.toLowerCase()} creations
          </h2>
          <Link href={`${base}/creations`} className="text-xs text-ivory/60 hover:text-[var(--u-accent)]">
            My creations →
          </Link>
        </div>
        {recent.length ? (
          <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
            {recent.map((c) => (
              <li key={c.id}>
                <CreationTile c={c} href={`${base}/creations/${c.id}`} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-5 rounded-[var(--radius-soft)] border border-dashed border-line-strong p-10 text-center">
            <p className="font-display text-2xl font-light text-ivory">Nothing created here yet.</p>
            <p className="mt-2 text-sm text-ivory/60">Start from a gallery design or a blank canvas.</p>
          </div>
        )}
      </section>

      <section aria-labelledby="ov-cats">
        <div className="flex items-baseline justify-between">
          <h2 id="ov-cats" className="eyebrow">
            {u.workspace.categoryLabel} categories
          </h2>
          <Link href={`${base}/categories`} className="text-xs text-ivory/60 hover:text-[var(--u-accent)]">
            All categories →
          </Link>
        </div>
        <ul className="mt-5 flex flex-wrap gap-2">
          {u.workspace.categories.map((c) => (
            <li key={c.value}>
              <Link
                href={`${base}/gallery?category=${c.value}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-4 py-2 text-sm text-ivory/75 transition-colors hover:border-[var(--u-accent)] hover:text-ivory"
              >
                {c.label} <ArrowUpRight aria-hidden className="h-3 w-3" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {u.roadmap.length > 0 && (
        <p className="text-xs text-mist">On the roadmap for {u.name}: {u.roadmap.join(" · ")} — not yet available.</p>
      )}
    </div>
  );
}
