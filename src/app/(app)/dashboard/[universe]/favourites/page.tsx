import type { Metadata } from "next";
import Link from "next/link";
import { getUniverse } from "@/config/universes";
import { galleryFor } from "@/config/gallery";
import { loadUniversePage } from "@/lib/universe-page";
import { galleryCounts, listCreations, listGalleryFavoriteIds } from "@/lib/data";
import { GalleryCard } from "@/components/gallery/GalleryCard";
import { CreationTile } from "@/components/app/CreationTile";

type Props = { params: Promise<{ universe: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = getUniverse((await params).universe);
  return { title: u ? `${u.name} favourites` : "Favourites" };
}

export default async function FavouritesPage({ params }: Props) {
  const { u, supabase } = await loadUniversePage(params, "favourites");
  const [favIds, counts, mine] = await Promise.all([
    listGalleryFavoriteIds(supabase, u.slug),
    galleryCounts(supabase, u.slug),
    listCreations(supabase, { universe: u.slug, favorites: true, limit: 60 }),
  ]);
  const designs = galleryFor(u.slug).filter((d) => favIds.has(d.id));
  const base = `/dashboard/${u.slug}`;

  return (
    <div className="space-y-12">
      <div>
        <p className="eyebrow text-[var(--u-accent)]">Favourites</p>
        <h2 className="mt-2 font-display text-4xl font-light text-ivory">What you&apos;ve kept close.</h2>
      </div>

      <section aria-labelledby="fav-gallery">
        <h3 id="fav-gallery" className="eyebrow">
          Gallery designs ({designs.length})
        </h3>
        {designs.length ? (
          <ul className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {designs.map((d) => (
              <li key={d.id}>
                <GalleryCard d={d} favorite count={counts.get(d.id)} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-ivory/60">
            Tap the heart on any{" "}
            <Link href={`${base}/gallery`} className="text-ivory underline decoration-[var(--u-accent)] underline-offset-4">
              gallery design
            </Link>{" "}
            to keep it here.
          </p>
        )}
      </section>

      <section aria-labelledby="fav-mine">
        <h3 id="fav-mine" className="eyebrow">
          Your creations ({mine.length})
        </h3>
        {mine.length ? (
          <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {mine.map((c) => (
              <li key={c.id}>
                <CreationTile c={c} href={`${base}/creations/${c.id}`} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-ivory/60">Mark your own creations as favourites from their detail page.</p>
        )}
      </section>
    </div>
  );
}
