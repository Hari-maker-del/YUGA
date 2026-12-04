import type { ServiceSlug } from "@/types";
import { cn } from "@/lib/cn";

/**
 * Line-drawn celestial glyphs — one per discipline. Each reads as a planet
 * with its own orbit/structure, echoing its 3D counterpart.
 */
export function ServiceGlyph({ slug, className }: { slug: ServiceSlug; className?: string }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1,
    vectorEffect: "non-scaling-stroke" as const,
  };
  return (
    <svg viewBox="0 0 80 80" className={cn("text-gold", className)} aria-hidden="true">
      {slug === "web-experiences" && (
        <g {...common}>
          <circle cx="40" cy="40" r="16" />
          <ellipse cx="40" cy="40" rx="34" ry="9" transform="rotate(-18 40 40)" />
          <path d="M26 36h28M25 44h30" opacity=".5" />
        </g>
      )}
      {slug === "e-commerce" && (
        <g {...common}>
          <polygon points="40,20 57,30 57,50 40,60 23,50 23,30" />
          <path d="M40 20v40M23 30l34 20M57 30L23 50" opacity=".45" />
          <circle cx="40" cy="40" r="33" opacity=".3" />
        </g>
      )}
      {slug === "digital-products" && (
        <g {...common}>
          <circle cx="40" cy="40" r="17" />
          <ellipse cx="40" cy="40" rx="17" ry="6" opacity=".55" />
          <ellipse cx="40" cy="40" rx="6" ry="17" opacity=".55" />
          <circle cx="40" cy="40" r="30" strokeDasharray="2 4" opacity=".6" />
        </g>
      )}
      {slug === "ui-ux-design" && (
        <g {...common}>
          <circle cx="40" cy="40" r="15" />
          <circle cx="40" cy="40" r="24" opacity=".45" />
          <circle cx="40" cy="40" r="33" opacity=".25" />
          <circle cx="64" cy="26" r="2.5" fill="currentColor" />
        </g>
      )}
      {slug === "brand-identity" && (
        <g {...common}>
          <circle cx="40" cy="40" r="14" />
          <ellipse cx="40" cy="40" rx="26" ry="6" transform="rotate(20 40 40)" />
          <ellipse cx="40" cy="40" rx="34" ry="8" transform="rotate(20 40 40)" opacity=".4" />
          <circle cx="35" cy="36" r="2" opacity=".6" />
          <circle cx="45" cy="44" r="3" opacity=".6" />
        </g>
      )}
      {slug === "creative-technology" && (
        <g {...common}>
          <circle cx="40" cy="40" r="13" />
          <ellipse cx="40" cy="40" rx="32" ry="10" transform="rotate(30 40 40)" opacity=".7" />
          <ellipse cx="40" cy="40" rx="32" ry="10" transform="rotate(-30 40 40)" opacity=".7" />
          <ellipse cx="40" cy="40" rx="32" ry="10" transform="rotate(90 40 40)" opacity=".4" />
        </g>
      )}
    </svg>
  );
}
