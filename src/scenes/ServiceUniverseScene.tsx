"use client";

import { useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { palette3d, sceneQuality, type QualityTier } from "@/config/scene";
import { services } from "@/config/services";
import { CentralPlanet } from "./CentralPlanet";
import { OrbitSystem, type OrbitBody } from "./OrbitSystem";
import { ParticleField } from "./ParticleField";
import { CameraController } from "./CameraController";
import { Lighting } from "./Lighting";

type ServiceUniverseSceneProps = {
  tier: Exclude<QualityTier, "static">;
  active: boolean;
  reducedMotion: boolean;
  selectedId: string | null;
  hoveredId: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  compact: boolean;
};

/** Interactive solar system: each planet is a YUGA discipline. */
export default function ServiceUniverseScene({
  tier,
  active,
  reducedMotion,
  selectedId,
  hoveredId,
  onSelect,
  onHover,
  compact,
}: ServiceUniverseSceneProps) {
  const q = sceneQuality[tier];
  const [dpr, setDpr] = useState(q.dpr[1]);

  const bodies: OrbitBody[] = useMemo(
    () => services.map((s) => ({ id: s.slug, label: s.planetName, index: s.index, look: s.look })),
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
        showLabels
        labelsActiveOnly={compact}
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
  );
}
