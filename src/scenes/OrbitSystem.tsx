"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import type { PlanetLook } from "@/types";
import { palette3d } from "@/config/scene";
import { createPlanetTexture } from "./planetTextures";

export type OrbitBody = {
  id: string;
  label?: string;
  index?: string;
  look: PlanetLook;
};

type OrbitSystemProps = {
  bodies: OrbitBody[];
  animate?: boolean;
  segments?: number;
  interactive?: boolean;
  selectedId?: string | null;
  hoveredId?: string | null;
  onSelect?: (id: string) => void;
  onHover?: (id: string | null) => void;
  showLabels?: boolean;
  /** Only label the selected/hovered body (for small screens) */
  labelsActiveOnly?: boolean;
  orbitOpacity?: number;
  /** Uniform scale applied to orbit radii (planet sizes unaffected) */
  spread?: number;
};

/** Orbit path drawn as a hairline loop. */
function OrbitPath({ radius, opacity, highlighted }: { radius: number; opacity: number; highlighted: boolean }) {
  const geometry = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const steps = 192;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <lineLoop geometry={geometry}>
      <lineBasicMaterial
        color={highlighted ? palette3d.gold : palette3d.ivory}
        transparent
        opacity={highlighted ? Math.min(1, opacity * 3) : opacity}
        depthWrite={false}
      />
    </lineLoop>
  );
}

type PlanetProps = {
  body: OrbitBody;
  seed: number;
  segments: number;
  spread: number;
  clock: MutableRefObject<number>;
  interactive: boolean;
  selected: boolean;
  hovered: boolean;
  onSelect?: (id: string) => void;
  onHover?: (id: string | null) => void;
  showLabel: boolean;
};

function Planet({
  body,
  seed,
  segments,
  spread,
  clock,
  interactive,
  selected,
  hovered,
  onSelect,
  onHover,
  showLabel,
}: PlanetProps) {
  const group = useRef<THREE.Group>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const { look } = body;
  const orbit = look.orbit * spread;
  const phase = seed * 1.913;

  const texture = useMemo(() => createPlanetTexture(look, seed + 1), [look, seed]);
  useEffect(() => () => texture.dispose(), [texture]);

  useFrame((_, delta) => {
    const t = clock.current;
    const a = phase + t * look.speed;
    if (group.current) group.current.position.set(Math.cos(a) * orbit, 0, Math.sin(a) * orbit);
    if (mesh.current) {
      mesh.current.rotation.y += Math.min(delta, 0.05) * 0.25;
      const target = selected ? 1.28 : hovered ? 1.14 : 1;
      const s = THREE.MathUtils.damp(mesh.current.scale.x, target, 6, Math.min(delta, 0.05));
      mesh.current.scale.setScalar(s);
    }
  });

  const handlers = interactive
    ? {
        onPointerOver: (e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          onHover?.(body.id);
          document.body.style.cursor = "pointer";
        },
        onPointerOut: () => {
          onHover?.(null);
          document.body.style.cursor = "";
        },
        onClick: (e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onSelect?.(body.id);
        },
      }
    : {};

  const faceted = look.surface === "faceted";
  const glass = look.surface === "glass";

  return (
    <group ref={group}>
      <mesh ref={mesh} {...handlers}>
        {faceted ? (
          <icosahedronGeometry args={[look.radius, 2]} />
        ) : (
          <sphereGeometry args={[look.radius, segments, segments]} />
        )}
        <meshPhysicalMaterial
          map={texture}
          color={glass ? "#ffffff" : "#ffffff"}
          metalness={look.metalness}
          roughness={look.roughness}
          flatShading={faceted}
          clearcoat={glass ? 1 : 0.35}
          clearcoatRoughness={0.15}
          transparent={glass}
          opacity={glass ? 0.78 : 1}
          emissive={look.accent}
          emissiveIntensity={selected ? 0.16 : hovered ? 0.1 : 0.02}
        />
      </mesh>

      {look.surface === "wire" && (
        <mesh scale={1.06}>
          <icosahedronGeometry args={[look.radius, 1]} />
          <meshBasicMaterial color={look.accent} wireframe transparent opacity={0.45} />
        </mesh>
      )}

      {look.ring && (
        <mesh rotation={[-Math.PI / 2 + 0.35, 0, 0]}>
          <ringGeometry args={[look.radius * 1.45, look.radius * 1.62, 96]} />
          <meshBasicMaterial
            color={look.accent}
            transparent
            opacity={0.5}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {(selected || hovered) && interactive && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[look.radius * 1.9, look.radius * 1.94, 96]} />
          <meshBasicMaterial color={palette3d.gold} transparent opacity={0.9} side={THREE.DoubleSide} />
        </mesh>
      )}

      {showLabel && body.label && (
        <Html
          position={[0, look.radius + 0.55, 0]}
          center
          zIndexRange={[20, 0]}
          style={{ pointerEvents: "none", whiteSpace: "nowrap" }}
        >
          <div
            aria-hidden="true"
            className={`flex flex-col items-center gap-1 transition-opacity duration-500 ${
              selected || hovered ? "opacity-100" : "opacity-60"
            }`}
          >
            <span className="font-sans text-[10px] tracking-[0.3em] text-gold">{body.index}</span>
            <span className="font-display text-sm tracking-wide text-ivory sm:text-base">{body.label}</span>
          </div>
        </Html>
      )}
    </group>
  );
}

/**
 * A set of bodies orbiting the origin. Time is accumulated locally so the
 * system can ease to a near-standstill when the visitor hovers a planet.
 */
export function OrbitSystem({
  bodies,
  animate = true,
  segments = 48,
  interactive = false,
  selectedId = null,
  hoveredId = null,
  onSelect,
  onHover,
  showLabels = false,
  labelsActiveOnly = false,
  orbitOpacity = 0.08,
  spread = 1,
}: OrbitSystemProps) {
  const clock = useRef(0);
  const speed = useRef(1);

  useFrame((_, delta) => {
    if (!animate) return;
    const d = Math.min(delta, 0.05);
    const target = hoveredId ? 0.15 : selectedId ? 0.45 : 1;
    speed.current = THREE.MathUtils.damp(speed.current, target, 3, d);
    clock.current += d * speed.current;
  });

  useEffect(() => () => void (document.body.style.cursor = ""), []);

  return (
    <group>
      {bodies.map((body, i) => (
        <group key={body.id} rotation={[body.look.tilt, 0, body.look.tilt * 0.5]}>
          <OrbitPath
            radius={body.look.orbit * spread}
            opacity={orbitOpacity}
            highlighted={interactive && (selectedId === body.id || hoveredId === body.id)}
          />
          <Planet
            body={body}
            seed={i}
            segments={segments}
            spread={spread}
            clock={clock}
            interactive={interactive}
            selected={selectedId === body.id}
            hovered={hoveredId === body.id}
            onSelect={onSelect}
            onHover={onHover}
            showLabel={
              showLabels && (!labelsActiveOnly || selectedId === body.id || hoveredId === body.id)
            }
          />
        </group>
      ))}
    </group>
  );
}
