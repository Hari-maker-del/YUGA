import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { getUniverse } from "@/config/universes";
import { galleryFor, type GalleryDesign } from "@/config/gallery";
import { loadUniversePage } from "@/lib/universe-page";
import { galleryCounts, listGalleryFavoriteIds } from "@/lib/data";
import { GalleryCard } from "@/components/gallery/GalleryCard";
import { cn } from "@/lib/cn";

type Search = { q?: string; category?: string; collection?: string; sort?: string };
type Props = { params: Promise<{ universe: string }>; searchParams: Promise<Search> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = getUniverse((await params).universe);
  return { title: u ? `${u.name} Gallery` : "Gallery" };
}

const sorts = [
  { key: "featured", label: "Featured" },
  { key: "trending", label: "Trending" },
  { key: "recent", label: "Recently added" },
] as const;

export default async function GalleryPage({ params, searchParams }: Props) {
  const { u, supabase } = await loadUniversePage(params, "gallery");
  const sp = await searchParams;
  const [favIds, counts] = await Promise.all([listGalleryFavoriteIds(supabase, u.slug), galleryCounts(supabase, u.slug)]);
  const all = galleryFor(u.slug);
  const base = `/dashboard/${u.slug}/gallery`;

  const q = sp.q?.trim().toLowerCase().slice(0, 80) ?? "";
  const category = u.workspace.categories.some((c) => c.value === sp.category) ? sp.category : undefined;
  const collections = [...new Set(all.map((d) => d.collection))];
  const collection = collections.includes(sp.collection ?? "") ? sp.collection : undefined;
  const sort = sorts.some((s) => s.key === sp.sort) ? sp.sort! : "featured";
  const filtered = Boolean(q || category || collection);

  const byTrending = (a: GalleryDesign, b: GalleryDesign) => (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0) || Number(b.featured ?? 0) - Number(a.featured ?? 0);
  const byRecent = (a: GalleryDesign, b: GalleryDesign) => b.added.localeCompare(a.added);
  const byFeatured = (a: GalleryDesign, b: GalleryDesign) => Number(b.featured ?? 0) - Number(a.featured ?? 0) || byRecent(a, b);

  const results = all
    .filter((d) => !category || d.category === category)
    .filter((d) => !collection || d.collection === collection)
    .filter((d) => !q || [d.title, d.description, d.prompt, d.collection, ...d.tags].join(" ").toLowerCase().includes(q))
    .sort(sort === "trending" ? byTrending : sort === "recent" ? byRecent : byFeatured);

  const href = (patch: Partial<Search>) => {
    const p = new URLSearchParams();
    const merged = { q: sp.q, category, collection, sort: sort === "featured" ? undefined : sort, ...patch };
    Object.entries(merged).forEach(([k, v]) => v && p.set(k, v));
    const s = p.toString();
    return s ? `${base}?${s}` : base;
  };

  const card = (d: GalleryDesign) => <GalleryCard d={d} favorite={favIds.has(d.id)} count={counts.get(d.id)} />;

  return (
    <div className="space-y-10">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="eyebrow text-[var(--u-accent)]">Explore Gallery</p>
          <h2 className="mt-2 font-display text-4xl font-light text-ivory">Curated {u.name.toLowerCase()} starting points.</h2>
          <p className="mt-2 max-w-2xl text-sm text-ivory/60">
            Designs curated by YUGA, shown as illustrations. Open any of them in the editor to customise every property,
            or use one as a reference. Your private creations never appear here.
          </p>
        </div>
        <form action={base} role="search" className="relative w-full md:w-72">
          {category && <input type="hidden" name="category" value={category} />}
          {collection && <input type="hidden" name="collection" value={collection} />}
          <label htmlFor="gallery-q" className="sr-only">
            Search the {u.name} gallery
          </label>
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" />
          <input
            id="gallery-q"
            name="q"
            defaultValue={sp.q}
            placeholder="Search designs"
            className="w-full rounded-full border border-line-strong bg-ink-900 py-2.5 pl-10 pr-4 text-sm text-ivory placeholder:text-mist/60 focus:border-[var(--u-accent)] focus:outline-none"
          />
        </form>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div role="group" aria-label="Filter by category" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
          <Link href={href({ category: undefined })} aria-pressed={!category} className={pill(!category)}>
            All {u.workspace.categoryLabel.toLowerCase()}s
          </Link>
          {u.workspace.categories.map((c) => (
            <Link key={c.value} href={href({ category: c.value })} aria-pressed={category === c.value} className={pill(category === c.value)}>
              {c.label}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-mist">Sort</span>
          {sorts.map((s) => (
            <Link key={s.key} href={href({ sort: s.key === "featured" ? undefined : s.key })} aria-pressed={sort === s.key} className={pill(sort === s.key, true)}>
              {s.label}
            </Link>
          ))}
        </div>
      </div>

      {filtered || sort !== "featured" ? (
        <section aria-label="Results">
          <p className="text-sm text-mist" aria-live="polite">
            {results.length} {results.length === 1 ? "design" : "designs"}
            {collection ? ` in “${collection}”` : ""} ·{" "}
            <Link href={base} className="text-ivory/70 hover:text-[var(--u-accent)]">
              reset
            </Link>
          </p>
          {results.length ? (
            <ul className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((d) => (
                <li key={d.id}>{card(d)}</li>
              ))}
            </ul>
          ) : (
            <div className="mt-5 rounded-[var(--radius-soft)] border border-dashed border-line-strong p-10 text-center">
              <p className="font-display text-2xl font-light text-ivory">No designs match.</p>
              <Link href={`/dashboard/${u.slug}/create`} className="mt-3 inline-block text-sm text-ivory underline decoration-[var(--u-accent)] underline-offset-4">
                Start from scratch instead
              </Link>
            </div>
          )}
        </section>
      ) : (
        <>
          <section aria-labelledby="g-featured">
            <h3 id="g-featured" className="eyebrow">
              Featured designs
            </h3>
            <ul className="mt-5 grid gap-5 md:grid-cols-2">
              {results.filter((d) => d.featured).slice(0, 4).map((d) => (
                <li key={d.id}>
                  <GalleryCard d={d} favorite={favIds.has(d.id)} count={counts.get(d.id)} size="lg" />
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="g-collections">
            <h3 id="g-collections" className="eyebrow">
              Curated collections
            </h3>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {collections.map((c) => {
                const items = all.filter((d) => d.collection === c);
                return (
                  <li key={c}>
                    <Link href={href({ collection: c })} className="block rounded-[var(--radius-soft)] border border-line p-5 transition-colors hover:border-[var(--u-accent)]">
                      <p className="font-display text-2xl text-ivory">{c}</p>
                      <p className="mt-1 text-xs text-mist">{items.length} designs</p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="g-trending">
            <h3 id="g-trending" className="eyebrow">
              Trending
            </h3>
            <ul className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {[...all].sort(byTrending).slice(0, 3).map((d) => (
                <li key={d.id}>{card(d)}</li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="g-recent">
            <h3 id="g-recent" className="eyebrow">
              Recently added
            </h3>
            <ul className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {[...all].sort(byRecent).slice(0, 6).map((d) => (
                <li key={d.id}>{card(d)}</li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}

function pill(active: boolean, small = false) {
  return cn(
    "shrink-0 whitespace-nowrap rounded-full border transition-colors",
    small ? "px-3 py-1 text-xs" : "px-4 py-2 text-sm",
    active ? "border-[var(--u-accent)] bg-[color-mix(in_srgb,var(--u-accent)_14%,transparent)] text-ivory" : "border-line-strong text-ivory/65 hover:text-ivory",
  );
}
