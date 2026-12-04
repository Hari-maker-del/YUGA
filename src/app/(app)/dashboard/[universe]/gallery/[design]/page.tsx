import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Heart } from "lucide-react";
import { getGalleryDesign, galleryFor } from "@/config/gallery";
import { loadUniversePage } from "@/lib/universe-page";
import { galleryCounts, listGalleryFavoriteIds } from "@/lib/data";
import { GalleryArt } from "@/components/gallery/GalleryArt";
import { GalleryCard } from "@/components/gallery/GalleryCard";
import { FavoriteButton } from "@/components/gallery/FavoriteButton";

type Props = { params: Promise<{ universe: string; design: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = getGalleryDesign((await params).design);
  return { title: d ? d.title : "Design" };
}

export default async function GalleryDesignPage({ params }: Props) {
  const p = await params;
  const { u, supabase } = await loadUniversePage(Promise.resolve({ universe: p.universe }), `gallery/${p.design}`);
  const d = getGalleryDesign(p.design);
  if (!d || d.universe !== u.slug) notFound();
  const [favIds, counts] = await Promise.all([listGalleryFavoriteIds(supabase, u.slug), galleryCounts(supabase, u.slug)]);
  const base = `/dashboard/${u.slug}`;
  const categoryLabel = u.workspace.categories.find((c) => c.value === d.category)?.label;
  const properties = u.workspace.fields
    .map((f) => {
      const v = d.options[f.id];
      if (!v || (Array.isArray(v) && !v.length)) return null;
      const label = (x: string) => (f.kind === "text" ? x : (f.options.find((o) => o.value === x)?.label ?? x));
      return { label: f.label, value: Array.isArray(v) ? v.map(label).join(", ") : label(v) };
    })
    .filter((x): x is { label: string; value: string } => Boolean(x));
  const related = galleryFor(u.slug).filter((x) => x.id !== d.id && (x.collection === d.collection || x.category === d.category)).slice(0, 3);

  return (
    <div className="space-y-12">
      <Link href={`${base}/gallery`} className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-mist hover:text-ivory">
        <ArrowLeft aria-hidden className="h-3.5 w-3.5" /> Gallery
      </Link>
      <div className="grid gap-10 xl:grid-cols-12">
        <div className="overflow-hidden rounded-[var(--radius-soft)] border border-line xl:col-span-7">
          <div className="aspect-[4/3]">
            <GalleryArt universe={u.slug} category={d.category} palette={d.palette} title={d.title} />
          </div>
        </div>
        <div className="xl:col-span-5">
          <p className="eyebrow text-[var(--u-accent)]">
            {categoryLabel} · {d.collection}
          </p>
          <h2 className="mt-3 font-display text-5xl font-light leading-tight text-ivory">{d.title}</h2>
          <p className="mt-4 text-ivory/70">{d.description}</p>
          <p className="mt-3 flex items-center gap-2 text-xs text-mist">
            <Heart aria-hidden className="h-3.5 w-3.5" strokeWidth={1.5} /> {counts.get(d.id) ?? 0} favourites · curated by YUGA ·
            illustration, not an AI render
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`${base}/editor?design=${d.id}`} className="rounded-full bg-ivory px-5 py-3 text-[11px] uppercase tracking-[0.2em] text-void transition-colors hover:bg-[var(--u-accent)]">
              Open in editor
            </Link>
            <Link href={`${base}/create?reference=${d.id}`} className="rounded-full border border-line-strong px-5 py-3 text-[11px] uppercase tracking-[0.2em] text-ivory hover:border-[var(--u-accent)]">
              Use as reference
            </Link>
            <FavoriteButton designId={d.id} initial={favIds.has(d.id)} title={d.title} variant="pill" />
          </div>

          <dl className="mt-10 grid grid-cols-2 gap-5 border-t border-line pt-8">
            {properties.map((pr) => (
              <div key={pr.label}>
                <dt className="eyebrow">{pr.label}</dt>
                <dd className="mt-1.5 text-sm text-ivory/85">{pr.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8">
            <h3 className="eyebrow">Brief</h3>
            <p className="editorial-italic mt-2 text-lg text-ivory/80">“{d.prompt}”</p>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related">
          <h3 id="related" className="eyebrow">
            More like this
          </h3>
          <ul className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {related.map((r) => (
              <li key={r.id}>
                <GalleryCard d={r} favorite={favIds.has(r.id)} count={counts.get(r.id)} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
