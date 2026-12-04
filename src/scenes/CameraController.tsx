"use client";

import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

type Keyframe = [number, [number, number, number], [number, number, number]];

type CameraControllerProps = {
  /** 0 → 1 scroll progress; read every frame without re-rendering React */
  progress?: MutableRefObject<number>;
  path: Keyframe[];
  /** Pointer parallax strength (0 disables) */
  parallax?: number;
  /** Damping (higher = snappier) */
  damping?: number;
};

function sample(path: Keyframe[], t: number, outPos: THREE.Vector3, outLook: THREE.Vector3) {
  const p = THREE.MathUtils.clamp(t, 0, 1);
  let i = 0;
  while (i < path.length - 2 && p > path[i + 1][0]) i++;
  const [t0, p0, l0] = path[i];
  const [t1, p1, l1] = path[Math.min(i + 1, path.length - 1)];
  const span = t1 - t0 || 1;
  // Smootherstep between keyframes for a cinematic, weighted feel
  let k = THREE.MathUtils.clamp((p - t0) / span, 0, 1);
  k = k * k * k * (k * (k * 6 - 15) + 10);
  outPos.set(
    THREE.MathUtils.lerp(p0[0], p1[0], k),
    THREE.MathUtils.lerp(p0[1], p1[1], k),
    THREE.MathUtils.lerp(p0[2], p1[2], k),
  );
  outLook.set(
    THREE.MathUtils.lerp(l0[0], l1[0], k),
    THREE.MathUtils.lerp(l0[1], l1[1], k),
    THREE.MathUtils.lerp(l0[2], l1[2], k),
  );
}

/**
 * Drives the camera along a keyframed path from scroll progress, with
 * gentle pointer parallax layered on top. All work happens in useFrame —
 * no React state, no re-renders.
 */
export function CameraController({ progress, path, parallax = 1, damping = 2.4 }: CameraControllerProps) {
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);
  const look = useRef(new THREE.Vector3(...path[0][2]));
  const pointer = useRef(new THREE.Vector2());

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    sample(path, progress?.current ?? 0, targetPos, targetLook);
    // Pull back on narrow/portrait viewports so the composition still breathes.
    const aspect = state.size.width / Math.max(1, state.size.height);
    const fit = THREE.MathUtils.clamp(1.6 / aspect, 1, 1.9);
    targetPos.sub(targetLook).multiplyScalar(fit).add(targetLook);

    pointer.current.x = THREE.MathUtils.damp(pointer.current.x, state.pointer.x, 2, d);
    pointer.current.y = THREE.MathUtils.damp(pointer.current.y, state.pointer.y, 2, d);
    targetPos.x += pointer.current.x * 0.6 * parallax;
    targetPos.y += pointer.current.y * 0.35 * parallax;

    const cam = state.camera;
    cam.position.x = THREE.MathUtils.damp(cam.position.x, targetPos.x, damping, d);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, targetPos.y, damping, d);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, targetPos.z, damping, d);
    look.current.lerp(targetLook, 1 - Math.exp(-damping * d));
    cam.lookAt(look.current);
  });

  return null;
}
