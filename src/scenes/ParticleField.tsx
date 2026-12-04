"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { palette3d } from "@/config/scene";
import { starFragment, starVertex } from "./shaders";

type ParticleFieldProps = {
  count: number;
  /** Inner and outer radius of the spherical shell */
  shell?: [number, number];
  size?: number;
  warmRatio?: number;
  opacity?: number;
  drift?: number;
  animate?: boolean;
  seed?: number;
};

/** Deterministic PRNG so server/client and re-mounts agree. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Twinkling star field / cosmic dust rendered as a single draw call. */
export function ParticleField({
  count,
  shell = [30, 90],
  size = 40,
  warmRatio = 0.12,
  opacity = 1,
  drift = 0.004,
  animate = true,
  seed = 7,
}: ParticleFieldProps) {
  const points = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const rand = mulberry32(seed);
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const warm = new Float32Array(count);
    const [rMin, rMax] = shell;
    for (let i = 0; i < count; i++) {
      const u = rand() * 2 - 1;
      const theta = rand() * Math.PI * 2;
      const r = rMin + Math.pow(rand(), 0.7) * (rMax - rMin);
      const s = Math.sqrt(1 - u * u);
      positions[i * 3] = r * s * Math.cos(theta);
      positions[i * 3 + 1] = r * u * 0.7;
      positions[i * 3 + 2] = r * s * Math.sin(theta);
      sizes[i] = 0.4 + Math.pow(rand(), 3) * 1.8;
      phases[i] = rand();
      warm[i] = rand() < warmRatio ? 1 : 0;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    g.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    g.setAttribute("aWarm", new THREE.BufferAttribute(warm, 1));
    return g;
  }, [count, shell, warmRatio, seed]);

  // Geometry is created manually, so it is disposed manually.
  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uScale: { value: size },
      uCool: { value: new THREE.Color(palette3d.ivory) },
      uWarm: { value: new THREE.Color(palette3d.gold) },
      uOpacity: { value: opacity },
    }),
    [size, opacity],
  );
  useFrame((state, delta) => {
    uniforms.uPixelRatio.value = state.viewport.dpr;
    if (!animate) return;
    const d = Math.min(delta, 0.05);
    uniforms.uTime.value += d;
    if (points.current) points.current.rotation.y += d * drift;
  });

  return (
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        vertexShader={starVertex}
        fragmentShader={starFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
