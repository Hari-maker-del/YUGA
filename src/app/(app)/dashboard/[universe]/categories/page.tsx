import type { Metadata } from "next";
import Link from "next/link";
import { getUniverse } from "@/config/universes";
import { galleryFor } from "@/config/gallery";
import { loadUniversePage } from "@/lib/universe-page";
import { listCreations } from "@/lib/data";
import { GalleryArt } from "@/components/gallery/GalleryArt";

type Props = { params: Promise<{ universe: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = getUniverse((await params).universe);
  return { title: u ? `${u.name} categories` : "Categories" };
}

/** The universe's working categories, each with gallery, creations and create entry points. */
export default async function CategoriesPage({ params }: Props) {
  const { u, supabase } = await loadUniversePage(params, "categories");
  const designs = galleryFor(u.slug);
  const mine = await listCreations(supabase, { universe: u.slug, limit: 200 });
  const base = `/dashboard/${u.slug}`;

  return (
    <div className="space-y-12">
      <div>
        <p className="eyebrow text-[var(--u-accent)]">Categories</p>
        <h2 className="mt-2 font-display text-4xl font-light text-ivory">Every {u.workspace.categoryLabel.toLowerCase()} in {u.name}.</h2>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {u.workspace.categories.map((c) => {
          const g = designs.filter((d) => d.category === c.value);
          const sample = g[0];
          const own = mine.filter((m) => m.category === c.value).length;
          return (
            <li key={c.value} className="overflow-hidden rounded-[var(--radius-soft)] border border-line bg-ink-900">
              <div className="aspect-[16/8]">
                <GalleryArt universe={u.slug} category={c.value} palette={sample?.palette ?? ["#0b0b0b", u.identity.accent, "#f5f3ef"]} title={c.label} />
              </div>
              <div className="p-5">
                <p className="font-display text-2xl text-ivory">{c.label}</p>
                <p className="mt-1 text-xs text-mist">
                  {g.length} gallery {g.length === 1 ? "design" : "designs"} · {own} of yours
                </p>
                <div className="mt-4 flex flex-wrap gap-2 text-[11px] uppercase tracking-[0.16em]">
                  <Link href={`${base}/create?category=${c.value}`} className="rounded-full bg-ivory px-3 py-1.5 text-void hover:bg-[var(--u-accent)]">
                    Create
                  </Link>
                  {g.length > 0 && (
                    <Link href={`${base}/gallery?category=${c.value}`} className="rounded-full border border-line-strong px-3 py-1.5 text-ivory/75 hover:text-ivory">
                      Gallery
                    </Link>
                  )}
                  {own > 0 && (
                    <Link href={`${base}/creations?category=${c.value}`} className="rounded-full border border-line-strong px-3 py-1.5 text-ivory/75 hover:text-ivory">
                      Mine
                    </Link>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <section aria-labelledby="territory">
        <h3 id="territory" className="eyebrow">
          The wider {u.name.toLowerCase()} territory
        </h3>
        <div className="mt-5 grid gap-px overflow-hidden rounded-[var(--radius-soft)] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {u.categories.map((group) => (
            <div key={group.group} className="bg-ink-900 p-6">
              <p className="eyebrow text-[var(--u-accent)]">{group.group}</p>
              <ul className="mt-3 space-y-1.5 text-sm text-ivory/75">
                {group.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
