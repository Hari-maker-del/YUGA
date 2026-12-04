import * as THREE from "three";

/**
 * Screen anchors: DOM elements that follow points in the 3D scene.
 *
 * Why not Drei <Html>? Each <Html> creates its own nested React DOM root and
 * unmounts it synchronously from a layout-effect cleanup. That cleanup runs
 * inside React Three Fiber's commit (Strict Mode effect replays, unmounts),
 * which React reports as "Attempted to synchronously unmount a root while
 * React was already rendering".
 *
 * Instead, anchored elements live in the ordinary React DOM tree, in an
 * overlay above the canvas. The scene only writes their CSS transform each
 * frame through refs — no extra roots, no re-renders, nothing to unmount
 * mid-commit.
 */
/** A stable, mutable map of anchor id → element (create once, e.g. with useState). */
export type AnchorRegistry = Map<string, HTMLElement>;

const projected = new THREE.Vector3();

/** Ref callback that registers/unregisters an element under `id`. */
export function registerAnchor(registry: AnchorRegistry, id: string) {
  return (el: HTMLElement | null) => {
    if (el) registry.set(id, el);
    else registry.delete(id);
  };
}

/**
 * Positions `el` over `world` (a world-space point) for the given camera and
 * canvas size. Hidden when the point is behind the camera.
 */
export function placeAnchor(
  el: HTMLElement,
  world: THREE.Vector3,
  camera: THREE.Camera,
  size: { width: number; height: number },
) {
  projected.copy(world).project(camera);
  const visible = projected.z > -1 && projected.z < 1;
  const x = (projected.x * 0.5 + 0.5) * size.width;
  const y = (-projected.y * 0.5 + 0.5) * size.height;
  el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
  el.style.visibility = visible ? "visible" : "hidden";
}
