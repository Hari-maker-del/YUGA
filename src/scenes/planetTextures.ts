import * as THREE from "three";
import type { PlanetLook } from "@/types";

function rng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function shade(hex: string, amount: number) {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, amount);
  return `#${c.getHexString()}`;
}

/**
 * Small procedural surface maps (256×128) so every service planet has its
 * own character without downloading textures. Caller owns disposal.
 */
export function createPlanetTexture(look: PlanetLook, seed: number): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const rand = rng(seed * 9973 + 17);

  ctx.fillStyle = look.color;
  ctx.fillRect(0, 0, w, h);

  if (look.surface === "banded" || look.surface === "glass" || look.surface === "wire") {
    const bands = look.surface === "banded" ? 22 : 10;
    for (let i = 0; i < bands; i++) {
      const y = rand() * h;
      const bh = 1 + rand() * (look.surface === "banded" ? 9 : 5);
      ctx.globalAlpha = 0.08 + rand() * 0.22;
      ctx.fillStyle = shade(look.color, (rand() - 0.5) * 0.35);
      ctx.fillRect(0, y, w, bh);
    }
    if (look.surface === "banded") {
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = look.accent;
      ctx.fillRect(0, h * 0.46, w, 1.5);
      ctx.fillRect(0, h * 0.62, w, 0.8);
    }
  }

  if (look.surface === "crater") {
    for (let i = 0; i < 60; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 1 + Math.pow(rand(), 2.5) * 12;
      ctx.globalAlpha = 0.18 + rand() * 0.25;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = shade(look.color, -0.12);
      ctx.fill();
      ctx.globalAlpha *= 0.6;
      ctx.beginPath();
      ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.7, 0, Math.PI * 2);
      ctx.fillStyle = shade(look.color, 0.1);
      ctx.fill();
    }
  }

  if (look.surface === "smooth" || look.surface === "faceted") {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, shade(look.color, 0.06));
    g.addColorStop(0.5, look.color);
    g.addColorStop(1, shade(look.color, -0.06));
    ctx.globalAlpha = 1;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) {
      ctx.globalAlpha = rand() * 0.08;
      ctx.fillStyle = rand() > 0.5 ? "#ffffff" : "#000000";
      ctx.fillRect(rand() * w, rand() * h, 1, 1);
    }
  }

  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 2;
  return tex;
}
