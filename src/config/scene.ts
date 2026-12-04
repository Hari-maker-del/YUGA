/**
 * 3D scene configuration. Every tier-dependent number lives here so the
 * universe can be tuned in one place.
 */
export type QualityTier = "high" | "medium" | "low" | "static";

export type SceneQuality = {
  tier: QualityTier;
  /** Device pixel ratio range for the renderer */
  dpr: [number, number];
  stars: number;
  dust: number;
  planetSegments: number;
  antialias: boolean;
  /** Use the custom shader planet surface (otherwise a standard material) */
  shaderSurface: boolean;
  /** Environment reflections via procedural lightformers */
  environment: boolean;
  /** Pointer-driven parallax strength */
  parallax: number;
};

export const sceneQuality: Record<Exclude<QualityTier, "static">, SceneQuality> = {
  high: {
    tier: "high",
    dpr: [1, 1.75],
    stars: 2600,
    dust: 420,
    planetSegments: 128,
    antialias: true,
    shaderSurface: true,
    environment: true,
    parallax: 1,
  },
  medium: {
    tier: "medium",
    dpr: [1, 1.4],
    stars: 1400,
    dust: 200,
    planetSegments: 80,
    antialias: true,
    shaderSurface: true,
    environment: true,
    parallax: 0.6,
  },
  low: {
    tier: "low",
    dpr: [0.75, 1],
    stars: 650,
    dust: 0,
    planetSegments: 48,
    antialias: false,
    shaderSurface: false,
    environment: false,
    parallax: 0,
  },
};

export const palette3d = {
  void: "#050505",
  gold: "#d6b77a",
  goldDeep: "#8a6f42",
  silver: "#c6c6c6",
  ivory: "#f5f3ef",
} as const;

/**
 * Hero camera path, keyed by home-page scroll progress (0 → 1).
 * Each keyframe is [progress, position xyz, lookAt xyz].
 */
export const heroCameraPath: [number, [number, number, number], [number, number, number]][] = [
  [0, [0, 0.5, 13], [0, 0, 0]],
  [0.18, [2.8, 1.3, 10.4], [0.6, 0, 0]],
  [0.4, [-4.6, 2.8, 11.5], [-0.4, 0.2, 0]],
  [0.7, [0.8, -1.8, 15.5], [0, 0, 0]],
  [1, [0, 6, 18], [0, 0, 0]],
];
