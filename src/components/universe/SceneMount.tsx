"use client";

import dynamic from "next/dynamic";
import { useRef, useState, type MutableRefObject } from "react";
import { useQualityTier } from "@/hooks/useQualityTier";
import { usePrefersReducedMotion } from "@/hooks/useReducedMotion";
import { useSceneActivity } from "@/hooks/useSceneActivity";
import { cn } from "@/lib/cn";
import type { UniverseVariant } from "@/scenes/UniverseScene";
import { CelestialFallback } from "./CelestialFallback";

// The WebGL bundle (three, R3F, drei) is split out and loaded only on the client.
const UniverseScene = dynamic(() => import("@/scenes/UniverseScene"), { ssr: false });

type SceneMountProps = {
  variant: UniverseVariant;
  progress?: MutableRefObject<number>;
  className?: string;
};

/**
 * Mounts a universe scene with a premium static fallback underneath. The
 * canvas fades in only once WebGL is ready, and stops rendering whenever it
 * is off screen or the tab is hidden.
 */
export function SceneMount({ variant, progress, className }: SceneMountProps) {
  const host = useRef<HTMLDivElement>(null);
  const tier = useQualityTier();
  const reducedMotion = usePrefersReducedMotion();
  const active = useSceneActivity(host);
  const [ready, setReady] = useState(false);

  const canRender = tier !== null && tier !== "static";

  return (
    <div ref={host} className={cn("absolute inset-0 overflow-hidden bg-void", className)} aria-hidden="true">
      <CelestialFallback variant={variant} />
      {canRender && (
        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-[1600ms] ease-[var(--ease-gentle)]",
            ready ? "opacity-100" : "opacity-0",
          )}
        >
          <UniverseScene
            variant={variant}
            tier={tier}
            active={active}
            reducedMotion={reducedMotion}
            progress={progress}
            onReady={() => setReady(true)}
          />
        </div>
      )}
    </div>
  );
}
