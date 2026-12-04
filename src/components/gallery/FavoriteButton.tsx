"use client";

import { useOptimistic, useTransition } from "react";
import { Heart } from "lucide-react";
import { toggleGalleryFavorite } from "@/app/(app)/actions";
import { cn } from "@/lib/cn";

/** Favourite toggle for a curated gallery design (optimistic, server-persisted). */
export function FavoriteButton({
  designId,
  initial,
  title,
  variant = "icon",
}: {
  designId: string;
  initial: boolean;
  title: string;
  variant?: "icon" | "pill";
}) {
  const [pending, start] = useTransition();
  const [fav, setFav] = useOptimistic(initial);

  const toggle = () =>
    start(async () => {
      setFav(!fav);
      await toggleGalleryFavorite(designId, !fav);
    });

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={fav}
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs transition-colors",
          fav ? "border-[var(--u-accent)] text-ivory" : "border-line-strong text-ivory/75 hover:text-ivory",
        )}
      >
        <Heart aria-hidden className={cn("h-4 w-4", fav && "fill-[var(--u-accent)] text-[var(--u-accent)]")} strokeWidth={1.5} />
        {fav ? "Favourited" : "Add to favourites"}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-pressed={fav}
      aria-label={fav ? `Remove ${title} from favourites` : `Add ${title} to favourites`}
      className="flex h-9 w-9 items-center justify-center rounded-full bg-void/70 backdrop-blur transition-colors hover:bg-void"
    >
      <Heart aria-hidden className={cn("h-4 w-4", fav ? "fill-[var(--u-accent)] text-[var(--u-accent)]" : "text-ivory")} strokeWidth={1.5} />
    </button>
  );
}
