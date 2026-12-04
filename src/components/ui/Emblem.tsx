import Image from "next/image";
import { cn } from "@/lib/cn";

/**
 * Official YUGA brand assets (derived from the master logo lockup by
 * transparent cut-out; see public/brand/):
 *  - yuga-mark.png / yuga-mark-256.png  the brushed-metal "Y" with gold seam
 *  - yuga-wordmark.png                  the "YUGA" letterforms
 *  - yuga-logo.webp                     the full lockup on black
 */
export const brand = {
  mark: { src: "/brand/yuga-mark-256.png", width: 256, height: 192 },
  markLarge: { src: "/brand/yuga-mark.png", width: 763, height: 573 },
  wordmark: { src: "/brand/yuga-wordmark.png", width: 934, height: 159 },
} as const;

type EmblemProps = {
  className?: string;
  /** Gentle gold glow pulse (CSS only, disabled under reduced motion) */
  animated?: boolean;
  /** Accessible name; omit when decorative */
  title?: string;
  /** Use the high-resolution mark (for large displays) */
  large?: boolean;
  priority?: boolean;
};

/** The YUGA "Y" mark. Size it with explicit classes (e.g. `h-8 w-auto`); object-contain prevents distortion. */
export function Emblem({ className, animated = false, title, large = false, priority = false }: EmblemProps) {
  const src = large ? brand.markLarge : brand.mark;
  return (
    <Image
      src={src.src}
      width={src.width}
      height={src.height}
      alt={title ?? ""}
      aria-hidden={title ? undefined : true}
      preload={priority}
      sizes={large ? "(max-width: 768px) 60vw, 480px" : "96px"}
      className={cn(
        "select-none object-contain",
        animated && "motion-safe:animate-[yuga-glow_2.8s_var(--ease-gentle)_infinite]",
        className,
      )}
      draggable={false}
    />
  );
}

/** The "YUGA" wordmark. Size it with explicit classes (e.g. `h-4 w-auto` or `w-full h-auto`). */
export function Wordmark({
  className,
  priority = false,
  decorative = false,
}: {
  className?: string;
  priority?: boolean;
  /** Hide from assistive tech when the name is already announced nearby */
  decorative?: boolean;
}) {
  const { src, width, height } = brand.wordmark;
  return (
    <Image
      src={src}
      width={width}
      height={height}
      alt={decorative ? "" : "YUGA"}
      aria-hidden={decorative || undefined}
      preload={priority}
      sizes="(max-width: 768px) 80vw, 920px"
      className={cn("select-none object-contain", className)}
      draggable={false}
    />
  );
}
