import Link from "next/link";
import { FileText, ImageOff, Star } from "lucide-react";
import { getUniverse } from "@/config/universes";
import type { CreationView } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { UniverseGlyph } from "@/components/universe/UniverseGlyph";
import { cn } from "@/lib/cn";

/** Library/dashboard tile. Images come from short-lived signed URLs. */
export function CreationTile({ c, className, href }: { c: CreationView; className?: string; href?: string }) {
  const u = getUniverse(c.universe);
  return (
    <Link
      href={href ?? `/library/${c.id}`}
      className={cn("group block overflow-hidden rounded-[var(--radius-soft)] border border-line bg-ink-900 transition-colors hover:border-gold/50", className)}
    >
      <div className="relative aspect-square overflow-hidden bg-ink-800">
        {c.output === "image" && c.imageUrl ? (
          // Signed, private, short-lived URLs: plain <img> avoids caching them in the optimiser.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={c.imageUrl}
            alt={c.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : c.output === "plan" ? (
          <div className="flex h-full flex-col justify-between p-5">
            <FileText aria-hidden className="h-6 w-6 text-gold" strokeWidth={1.2} />
            <p className="line-clamp-5 font-display text-xl leading-snug text-ivory/85">{c.title}</p>
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-mist">
            <ImageOff aria-hidden className="h-6 w-6" strokeWidth={1.2} />
            <span className="text-xs">Image unavailable</span>
          </div>
        )}
        {c.is_favorite && (
          <Star aria-label="Favourite" className="absolute right-3 top-3 h-4 w-4 fill-gold text-gold" strokeWidth={1.5} />
        )}
      </div>
      <div className="flex items-start gap-3 p-4">
        {u && <UniverseGlyph slug={u.slug} className="mt-0.5 h-5 w-5 shrink-0" />}
        <div className="min-w-0">
          <p className="truncate text-sm text-ivory">{c.title}</p>
          <p className="mt-1 text-xs text-mist">
            {u?.name} · {formatDate(c.created_at)}
          </p>
        </div>
      </div>
    </Link>
  );
}
