"use client";

import { useEffect, useState } from "react";
import type { QualityTier } from "@/config/scene";

type NavigatorWithHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    const ok = Boolean(gl);
    (gl as WebGLRenderingContext | null)?.getExtension("WEBGL_lose_context")?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

/**
 * Picks a rendering tier from device hints. Runs once on the client;
 * returns `null` until decided so the static fallback shows first (no CLS,
 * no hydration mismatch).
 */
export function detectQualityTier(): QualityTier {
  if (!hasWebGL()) return "static";
  const nav = navigator as NavigatorWithHints;
  if (nav.connection?.saveData) return "static";

  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const width = window.innerWidth;

  if (cores <= 2 || memory <= 2) return "low";
  if (coarse || width < 768) return cores >= 6 && memory >= 4 ? "medium" : "low";
  if (width < 1100 || cores < 6) return "medium";
  return "high";
}

export function useQualityTier(): QualityTier | null {
  const [tier, setTier] = useState<QualityTier | null>(null);
  useEffect(() => {
    // Deferred so detection never blocks first paint.
    const id = window.requestAnimationFrame(() => setTier(detectQualityTier()));
    return () => window.cancelAnimationFrame(id);
  }, []);
  return tier;
}
