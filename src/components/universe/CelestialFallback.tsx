import { cn } from "@/lib/cn";

/** CSS-only universe. Shown before WebGL loads and on low-power devices. */
export function CelestialFallback({ variant = "hero" }: { variant?: "hero" | "ambient" | "finale" }) {
  return (
    <div className="celestial-fallback" aria-hidden="true">
      <div className="stars" />
      <div
        className={cn("orb")}
        style={
          variant === "ambient"
            ? { left: "78%", top: "52%", width: "min(54vw, 560px)" }
            : variant === "finale"
              ? { top: "118%", width: "min(150vw, 1500px)" }
              : undefined
        }
      />
      {variant === "hero" && <div className="ring" />}
    </div>
  );
}
