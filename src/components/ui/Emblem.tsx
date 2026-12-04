import { cn } from "@/lib/cn";

type EmblemProps = {
  className?: string;
  /** Animate the orbiting body (CSS only, respects reduced motion) */
  animated?: boolean;
  title?: string;
};

/**
 * The YUGA emblem: a sphere held within a tilted orbit, with a single
 * satellite — the idea, and the universe built around it.
 */
export function Emblem({ className, animated = false, title }: EmblemProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={cn("text-gold", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      fill="none"
    >
      <circle cx="32" cy="32" r="13" stroke="currentColor" strokeWidth="1.1" />
      <path d="M19.5 28.5c4.4 2.6 20.6 2.6 25 0" stroke="currentColor" strokeWidth="0.6" opacity="0.55" />
      <path d="M21 37c4 1.8 18 1.8 22 0" stroke="currentColor" strokeWidth="0.6" opacity="0.35" />
      <ellipse
        cx="32"
        cy="32"
        rx="29"
        ry="9.5"
        transform="rotate(-24 32 32)"
        stroke="currentColor"
        strokeWidth="0.8"
        opacity="0.8"
      />
      <g
        style={
          animated
            ? { transformOrigin: "32px 32px", animation: "yuga-orbit 9s linear infinite" }
            : undefined
        }
      >
        <circle cx="58.5" cy="20.2" r="2.2" fill="currentColor" />
      </g>
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return <span className={cn("wordmark", className)}>YUGA</span>;
}
