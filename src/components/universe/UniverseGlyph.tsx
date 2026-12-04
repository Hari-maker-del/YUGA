import type { UniverseSlug } from "@/config/universes";
import { cn } from "@/lib/cn";

/**
 * Line-drawn emblems for the five universes — each echoes its discipline:
 * a draped orbit (Fashion), a structural frame (Architecture), a faceted
 * gem (Accessories), nested rooms of light (Interior) and a network
 * lattice (Digital).
 */
export function UniverseGlyph({ slug, className }: { slug: UniverseSlug; className?: string }) {
  const s = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1,
    vectorEffect: "non-scaling-stroke" as const,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  return (
    <svg viewBox="0 0 80 80" className={cn("text-gold", className)} aria-hidden="true">
      {slug === "fashion" && (
        <g {...s}>
          <circle cx="40" cy="40" r="15" />
          <path d="M14 30c10 6 42 6 52 0" opacity=".55" />
          <path d="M18 52c9-10 35-10 44 0" opacity=".55" />
          <ellipse cx="40" cy="40" rx="34" ry="9" transform="rotate(-18 40 40)" />
        </g>
      )}
      {slug === "architecture" && (
        <g {...s}>
          <path d="M16 60V30l24-14 24 14v30z" />
          <path d="M16 30h48M28 60V38h24v22" opacity=".55" />
          <path d="M40 16v44" opacity=".3" />
          <path d="M8 62h64" />
        </g>
      )}
      {slug === "accessories" && (
        <g {...s}>
          <path d="M26 24h28l10 12-24 26-24-26z" />
          <path d="M16 36h48M26 24l8 12 6-12 6 12 8-12M34 36l6 26 6-26" opacity=".55" />
          <circle cx="40" cy="40" r="33" opacity=".25" />
        </g>
      )}
      {slug === "interior" && (
        <g {...s}>
          <rect x="14" y="18" width="52" height="44" />
          <rect x="24" y="28" width="32" height="34" opacity=".55" />
          <path d="M14 62l10-34M66 62L56 28" opacity=".4" />
          <circle cx="40" cy="24" r="2" fill="currentColor" />
        </g>
      )}
      {slug === "digital" && (
        <g {...s}>
          <circle cx="40" cy="40" r="14" />
          <circle cx="40" cy="40" r="30" strokeDasharray="2 4" opacity=".6" />
          {[
            [40, 10],
            [66, 55],
            [14, 55],
          ].map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <path d={`M40 40L${x} ${y}`} opacity=".45" />
              <circle cx={x} cy={y} r="2.5" fill="currentColor" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
