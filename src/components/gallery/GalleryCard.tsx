import Link from "next/link";
import { Heart } from "lucide-react";
import type { GalleryDesign } from "@/config/gallery";
import { getUniverse } from "@/config/universes";
import { GalleryArt } from "./GalleryArt";
import { FavoriteButton } from "./FavoriteButton";
import { cn } from "@/lib/cn";

export function GalleryCard({
  d,
  favorite,
  count,
  size = "md",
}: {
  d: GalleryDesign;
  favorite: boolean;
  count?: number;
  size?: "md" | "lg";
}) {
  const u = getUniverse(d.universe)!;
  const base = `/dashboard/${d.universe}`;
  const categoryLabel = u.workspace.categories.find((c) => c.value === d.category)?.label;
  return (
    <article className="group overflow-hidden rounded-[var(--radius-soft)] border border-line bg-ink-900 transition-colors hover:border-[color-mix(in_srgb,var(--u-accent)_55%,transparent)]">
      <div className={cn("relative overflow-hidden", size === "lg" ? "aspect-[16/10]" : "aspect-[4/3]")}>
        <Link href={`${base}/gallery/${d.id}`} aria-label={`View ${d.title}`} className="block h-full">
          <GalleryArt
            universe={d.universe}
            category={d.category}
            palette={d.palette}
            title={d.title}
            className="transition-transform duration-700 group-hover:scale-[1.04]"
          />
        </Link>
        <div className="absolute right-3 top-3">
          <FavoriteButton designId={d.id} initial={favorite} title={d.title} />
        </div>
        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-void/70 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-ivory/80 backdrop-blur">
          Curated
        </span>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-display text-xl text-ivory">
              <Link href={`${base}/gallery/${d.id}`}>{d.title}</Link>
            </h3>
            <p className="mt-0.5 truncate text-xs text-mist">
              {categoryLabel} · {d.collection}
            </p>
          </div>
          {typeof count === "number" && count > 0 && (
            <span className="flex shrink-0 items-center gap-1 text-xs tabular-nums text-mist" aria-label={`${count} favourites`}>
              <Heart aria-hidden className="h-3 w-3" strokeWidth={1.5} /> {count}
            </span>
          )}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href={`${base}/editor?design=${d.id}`}
            className="rounded-full bg-ivory px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-void transition-colors hover:bg-[var(--u-accent)]"
          >
            Open in editor
          </Link>
          <Link
            href={`${base}/create?reference=${d.id}`}
            className="rounded-full border border-line-strong px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-ivory/75 transition-colors hover:text-ivory"
          >
            Use as reference
          </Link>
        </div>
      </div>
    </article>
  );
}
