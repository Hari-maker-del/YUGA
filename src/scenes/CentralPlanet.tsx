"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { palette3d } from "@/config/scene";
import {
  atmosphereFragment,
  atmosphereVertex,
  planetFragment,
  planetVertex,
  ringFragment,
  ringVertex,
} from "./shaders";

type CentralPlanetProps = {
  radius?: number;
  segments?: number;
  shaderSurface?: boolean;
  ring?: boolean;
  animate?: boolean;
  lightDir?: [number, number, number];
  position?: [number, number, number];
  rotationSpeed?: number;
  atmosphereIntensity?: number;
};

/**
 * The creative core of the universe: a sculpted, slowly rotating sphere
 * with a champagne-gold atmosphere and a delicate banded ring.
 */
export function CentralPlanet({
  radius = 2.2,
  segments = 96,
  shaderSurface = true,
  ring = true,
  animate = true,
  lightDir = [-0.8, 0.55, 0.65],
  position = [0, 0, 0],
  rotationSpeed = 0.035,
  atmosphereIntensity = 1.25,
}: CentralPlanetProps) {
  const body = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const light = useMemo(() => new THREE.Vector3(...lightDir).normalize(), [lightDir]);

  const surfaceUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uLightDir: { value: light },
      uBase: { value: new THREE.Color("#3a342b") },
      uDeep: { value: new THREE.Color("#0c0b0a") },
      uGold: { value: new THREE.Color(palette3d.gold) },
    }),
    [light],
  );

  const atmosphereUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(palette3d.gold) },
      uLightDir: { value: light },
      uIntensity: { value: atmosphereIntensity },
    }),
    [light, atmosphereIntensity],
  );

  const inner = radius * 1.45;
  const outer = radius * 2.35;
  const ringUniforms = useMemo(
    () => ({
      uInner: { value: inner },
      uOuter: { value: outer },
      uColor: { value: new THREE.Color(palette3d.gold) },
      uColor2: { value: new THREE.Color(palette3d.silver) },
      uOpacity: { value: 0.26 },
    }),
    [inner, outer],
  );

  useFrame((_, delta) => {
    if (!animate) return;
    const d = Math.min(delta, 0.05);
    if (body.current) body.current.rotation.y += d * rotationSpeed;
    if (ringRef.current) ringRef.current.rotation.z += d * rotationSpeed * 0.25;
    surfaceUniforms.uTime.value += d;
  });

  return (
    <group position={position} rotation={[0.18, 0, -0.32]}>
      <mesh ref={body}>
        <sphereGeometry args={[radius, segments, segments]} />
        {shaderSurface ? (
          <shaderMaterial
            vertexShader={planetVertex}
            fragmentShader={planetFragment}
            uniforms={surfaceUniforms}
          />
        ) : (
          <meshStandardMaterial color="#2c2720" metalness={0.55} roughness={0.55} />
        )}
      </mesh>

      <mesh scale={1.14}>
        <sphereGeometry args={[radius, Math.max(32, segments / 2), Math.max(32, segments / 2)]} />
        <shaderMaterial
          vertexShader={atmosphereVertex}
          fragmentShader={atmosphereFragment}
          uniforms={atmosphereUniforms}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          transparent
          depthWrite={false}
        />
      </mesh>

      {ring && (
        <mesh ref={ringRef} rotation={[-Math.PI / 2 + 0.22, 0, 0]}>
          <ringGeometry args={[inner, outer, 160, 1]} />
          <shaderMaterial
            vertexShader={ringVertex}
            fragmentShader={ringFragment}
            uniforms={ringUniforms}
            side={THREE.DoubleSide}
            transparent
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}
