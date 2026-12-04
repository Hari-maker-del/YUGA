"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { palette3d } from "@/config/scene";

/**
 * Cinematic three-point rig: warm champagne key, cool silver rim, and a
 * near-black fill. Reflections come from procedural light-formers, so no
 * HDR file is downloaded.
 */
export function Lighting({ environment = true }: { environment?: boolean }) {
  return (
    <>
      <ambientLight intensity={0.06} />
      <directionalLight position={[-8, 5.5, 6.5]} intensity={2.6} color="#f3dfb6" />
      <directionalLight position={[7, -2, -6]} intensity={0.9} color={palette3d.silver} />
      <pointLight position={[0, 0, 0]} intensity={6} distance={9} decay={2} color={palette3d.gold} />
      {environment && (
        <Environment resolution={64} frames={1}>
          <Lightformer form="rect" intensity={2.2} color="#f3dfb6" position={[-6, 4, 6]} scale={[8, 3, 1]} />
          <Lightformer form="rect" intensity={0.8} color={palette3d.silver} position={[6, -2, -6]} scale={[6, 2, 1]} />
          <Lightformer form="ring" intensity={0.6} color={palette3d.gold} position={[0, 6, -4]} scale={4} />
        </Environment>
      )}
    </>
  );
}
