"use client";

import { useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { palette3d, sceneQuality, type QualityTier } from "@/config/scene";
import { universes } from "@/config/universes";
import { CentralPlanet } from "./CentralPlanet";
import { OrbitSystem, type OrbitBody } from "./OrbitSystem";
import { ParticleField } from "./ParticleField";
import { CameraController } from "./CameraController";
import { Lighting } from "./Lighting";
import { registerAnchor, type AnchorRegistry } from "./screenAnchors";
import { cn } from "@/lib/cn";

type UniverseSystemSceneProps = {
  tier: Exclude<QualityTier, "static">;
  active: boolean;
  reducedMotion: boolean;
  selectedId: string | null;
  hoveredId: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  compact: boolean;
};

/** Interactive solar system: each planet is one of the five YUGA universes. */
export default function UniverseSystemScene({
  tier,
  active,
  reducedMotion,
  selectedId,
  hoveredId,
  onSelect,
  onHover,
  compact,
}: UniverseSystemSceneProps) {
  const q = sceneQuality[tier];
  const [dpr, setDpr] = useState(q.dpr[1]);
  // Planet labels: plain DOM in this React tree, positioned by OrbitSystem each frame.
  // Created once: the registry and a stable ref callback per label.
  const [{ labelAnchors, labelRefs }] = useState(() => {
    const registry: AnchorRegistry = new Map();
    const refs = Object.fromEntries(universes.map((u) => [u.slug, registerAnchor(registry, u.slug)]));
    return { labelAnchors: registry, labelRefs: refs };
  });

  const bodies: OrbitBody[] = useMemo(
    () => universes.map((u) => ({ id: u.slug, label: u.name, index: u.index, look: u.look })),
    [],
  );

  const path = useMemo<[number, [number, number, number], [number, number, number]][]>(
    () =>
      compact
        ? [
            [0, [0, 14, 15], [0, -0.6, 0]],
            [1, [0, 14, 15], [0, -0.6, 0]],
          ]
        : [
            [0, [0, 6.5, 17], [0, -0.8, 0]],
            [1, [0, 6.5, 17], [0, -0.8, 0]],
          ],
    [compact],
  );

  return (
    <div className="absolute inset-0">
      <Canvas
        frameloop={!active ? "never" : reducedMotion ? "demand" : "always"}
        dpr={dpr}
        gl={{ antialias: q.antialias, powerPreference: "high-performance", alpha: false, stencil: false }}
        camera={{ fov: 36, near: 0.1, far: 200, position: path[0][1] }}
        onCreated={({ gl }) => gl.setClearColor(palette3d.void)}
        onPointerMissed={() => onHover(null)}
      >
        <PerformanceMonitor
          flipflops={3}
          onIncline={() => setDpr(q.dpr[1])}
          onDecline={() => setDpr(q.dpr[0])}
          onFallback={() => setDpr(q.dpr[0])}
        />
        <Lighting environment={q.environment} />
        <ParticleField count={Math.round(q.stars * 0.5)} shell={[30, 80]} size={40} animate={!reducedMotion} seed={11} />
        <CentralPlanet
          radius={1.35}
          segments={Math.round(q.planetSegments * 0.6)}
          shaderSurface={q.shaderSurface}
          ring={false}
          animate={!reducedMotion}
          atmosphereIntensity={1.6}
        />
        <OrbitSystem
          bodies={bodies}
          interactive
          labelAnchors={labelAnchors}
          animate={!reducedMotion}
          segments={Math.round(q.planetSegments / 2.5)}
          selectedId={selectedId}
          hoveredId={hoveredId}
          onSelect={onSelect}
          onHover={onHover}
          orbitOpacity={0.1}
          spread={compact ? 0.66 : 0.8}
        />
        <CameraController path={path} parallax={reducedMotion ? 0 : q.parallax * 0.5} damping={1.8} />
      </Canvas>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {bodies.map((b) => {
          const active = b.id === selectedId || b.id === hoveredId;
          return (
            <div
              key={b.id}
              ref={labelRefs[b.id]}
              className={cn(
                "invisible absolute left-0 top-0 flex flex-col items-center gap-1 whitespace-nowrap transition-opacity duration-500 will-change-transform",
                active ? "opacity-100" : compact ? "opacity-0" : "opacity-60",
              )}
            >
              <span className="font-sans text-[10px] tracking-[0.3em] text-gold">{b.index}</span>
              <span className="font-display text-sm tracking-wide text-ivory sm:text-base">{b.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
