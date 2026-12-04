"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion, useMediaQuery } from "@/hooks/useReducedMotion";

/**
 * A quiet trailing ring that grows over interactive elements. The native
 * cursor is NOT hidden, so precision, OS cursor settings and accessibility
 * tools are unaffected. Desktop (fine pointer) only.
 */
export function CustomCursor() {
  const fine = useMediaQuery("(pointer: fine) and (hover: hover)");
  const reduced = usePrefersReducedMotion();
  const ring = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const enabled = fine && !reduced;

  useEffect(() => {
    if (!enabled) return;
    let x = -100;
    let y = -100;
    let cx = -100;
    let cy = -100;
    let scale = 1;
    let targetScale = 1;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const el = e.target as Element | null;
      targetScale = el?.closest("a, button, [role='button'], input, select, textarea, label") ? 1.9 : 1;
      setVisible(true);
    };
    const onLeave = () => setVisible(false);

    const loop = () => {
      cx += (x - cx) * 0.18;
      cy += (y - cy) * 0.18;
      scale += (targetScale - scale) * 0.15;
      if (ring.current) {
        ring.current.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%) scale(${scale})`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div
      ref={ring}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[100] h-8 w-8 rounded-full border border-gold/50 mix-blend-difference transition-opacity duration-500"
      style={{ opacity: visible ? 1 : 0 }}
    />
  );
}
