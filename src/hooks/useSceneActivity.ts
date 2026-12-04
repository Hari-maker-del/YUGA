"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * True while the element is on screen AND the tab is visible.
 * Used to pause WebGL rendering so off-screen/inactive scenes cost nothing.
 */
export function useSceneActivity(ref: RefObject<HTMLElement | null>, rootMargin = "120px") {
  const [onScreen, setOnScreen] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), {
      rootMargin,
    });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);

  useEffect(() => {
    const update = () => setTabVisible(document.visibilityState === "visible");
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  return onScreen && tabVisible;
}
