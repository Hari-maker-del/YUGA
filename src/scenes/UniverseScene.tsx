"use client";

import { useMemo, useState, type MutableRefObject } from "react";
import Link from "next/link";
import { Canvas } from "@react-three/fiber";
import { Html, PerformanceMonitor } from "@react-three/drei";
import { heroCameraPath, palette3d, sceneQuality, type QualityTier } from "@/config/scene";
import { services } from "@/config/services";
import { CentralPlanet } from "./CentralPlanet";
import { OrbitSystem, type OrbitBody } from "./OrbitSystem";
import { ParticleField } from "./ParticleField";
import { CameraController } from "./CameraController";
import { Lighting } from "./Lighting";

export type UniverseVariant = "hero" | "ambient" | "finale";

type UniverseSceneProps = {
  variant: UniverseVariant;
  tier: Exclude<QualityTier, "static">;
  active: boolean;
  reducedMotion: boolean;
  progress?: MutableRefObject<number>;
  onReady?: () => void;
};

const beacons = [
  { label: "Our Universe", href: "/#universe", position: [-4.6, 1.7, 1.2] as [number, number, number] },
  { label: "Selected Creations", href: "/#work", position: [4.4, -1.3, 1.8] as [number, number, number] },
  { label: "Start a Project", href: "/contact", position: [2.2, 2.6, -1.5] as [number, number, number] },
];

/** Clickable navigation points floating in space (real, focusable links). */
function Beacons() {
  return (
    <>
      {beacons.map((b) => (
        <Html key={b.href} position={b.position} center zIndexRange={[30, 0]}>
          {/* Pointer shortcut only: the same destinations are keyboard-reachable
              via the hero CTAs and navigation, so the scene stays aria-hidden. */}
          <Link
            href={b.href}
            tabIndex={-1}
            className="group flex items-center gap-3 whitespace-nowrap rounded-full px-2 py-2 text-ivory/70 transition-colors hover:text-ivory focus-visible:text-ivory"
          >
            <span className="relative flex h-3 w-3 items-center justify-center">
              <span className="absolute h-3 w-3 rounded-full border border-gold/60 transition-transform duration-700 group-hover:scale-[1.8]" />
              <span className="h-1 w-1 rounded-full bg-gold" />
            </span>
            <span className="font-sans text-[10px] uppercase tracking-[0.3em] opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
              {b.label}
            </span>
          </Link>
        </Html>
      ))}
    </>
  );
}

const ambientPath: [number, [number, number, number], [number, number, number]][] = [
  [0, [0, 0, 12], [0, 0, 0]],
  [1, [0, 0, 12], [0, 0, 0]],
];

const finalePath: [number, [number, number, number], [number, number, number]][] = [
  [0, [0, 1.2, 10], [0, 1.4, 0]],
  [1, [0, 1.2, 10], [0, 1.4, 0]],
];

export default function UniverseScene({
  variant,
  tier,
  active,
  reducedMotion,
  progress,
  onReady,
}: UniverseSceneProps) {
  const q = sceneQuality[tier];
  const animate = !reducedMotion;

  const bodies: OrbitBody[] = useMemo(
    () => services.map((s) => ({ id: s.slug, label: s.planetName, index: s.index, look: s.look })),
    [],
  );

  // Adaptive rendering quality: drop resolution when the GPU struggles.
  const [dpr, setDpr] = useState(q.dpr[1]);

  const frameloop = !active ? "never" : reducedMotion ? "demand" : "always";

  return (
    <Canvas
      frameloop={frameloop}
      dpr={dpr}
      gl={{ antialias: q.antialias, powerPreference: "high-performance", alpha: false, stencil: false }}
      camera={{ fov: 38, near: 0.1, far: 300, position: variant === "hero" ? [0, 0.5, 13] : [0, 0, 12] }}
      onCreated={({ gl }) => {
        gl.setClearColor(palette3d.void);
        onReady?.();
      }}
      aria-hidden="true"
    >
      <PerformanceMonitor
        flipflops={3}
        onIncline={() => setDpr(q.dpr[1])}
        onDecline={() => setDpr(q.dpr[0])}
        onFallback={() => setDpr(q.dpr[0])}
      />
      <fog attach="fog" args={[palette3d.void, 18, 70]} />
      <Lighting environment={q.environment} />

      <ParticleField count={q.stars} shell={[28, 95]} size={44} animate={animate} />
      {q.dust > 0 && (
        <ParticleField
          count={q.dust}
          shell={[5, 20]}
          size={16}
          warmRatio={0.5}
          opacity={0.45}
          drift={-0.01}
          animate={animate}
          seed={42}
        />
      )}

      {variant === "hero" && (
        <>
          <CentralPlanet
            radius={2.2}
            segments={q.planetSegments}
            shaderSurface={q.shaderSurface}
            animate={animate}
          />
          <OrbitSystem bodies={bodies} animate={animate} segments={Math.round(q.planetSegments / 3)} spread={1.2} orbitOpacity={0.05} />
          {tier !== "low" && <Beacons />}
          <CameraController progress={progress} path={heroCameraPath} parallax={reducedMotion ? 0 : q.parallax} />
        </>
      )}

      {variant === "ambient" && (
        <>
          <CentralPlanet
            radius={2.6}
            position={[4.6, -0.6, -2]}
            segments={q.planetSegments}
            shaderSurface={q.shaderSurface}
            animate={animate}
            ring={tier !== "low"}
            rotationSpeed={0.02}
          />
          <CameraController path={ambientPath} parallax={reducedMotion ? 0 : q.parallax * 0.6} />
        </>
      )}

      {variant === "finale" && (
        <>
          <CentralPlanet
            radius={5.5}
            position={[0, -6.2, -3]}
            segments={q.planetSegments}
            shaderSurface={q.shaderSurface}
            animate={animate}
            ring={false}
            lightDir={[0, 1, 0.35]}
            rotationSpeed={0.012}
            atmosphereIntensity={1.6}
          />
          <CameraController path={finalePath} parallax={reducedMotion ? 0 : q.parallax * 0.5} />
        </>
      )}
    </Canvas>
  );
}
