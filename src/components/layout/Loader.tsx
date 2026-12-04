"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Emblem } from "@/components/ui/Emblem";
import { ease } from "@/lib/motion";

const SESSION_KEY = "yuga-intro-seen";

/**
 * A short introductory reveal, shown once per browser session. It never
 * blocks on asset loading — it simply holds for ~1.6s (0.4s with reduced
 * motion), and the visitor can dismiss it instantly by clicking or pressing
 * any key. The page underneath is already rendered and accessible.
 */
export function Loader() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SESSION_KEY) === "1";
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* storage unavailable — show intro once */
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hold = seen ? 0 : reduced ? 400 : 1700;
    const t = window.setTimeout(() => setShow(false), hold);
    const skip = () => setShow(false);
    window.addEventListener("keydown", skip, { once: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", skip);
    };
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="loader"
          id="yuga-loader"
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-void"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.9, ease: ease.gentle } }}
          onClick={() => setShow(false)}
          role="presentation"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.1, ease: ease.cinematic }}
          >
            <Emblem animated className="h-20 w-20" />
          </motion.div>
          <motion.p
            className="wordmark mt-8 pl-[0.42em] text-3xl text-ivory"
            initial={{ opacity: 0, letterSpacing: "0.8em" }}
            animate={{ opacity: 1, letterSpacing: "0.42em" }}
            transition={{ duration: 1.3, ease: ease.cinematic, delay: 0.2 }}
          >
            YUGA
          </motion.p>
          <motion.p
            className="eyebrow mt-4 pl-[0.32em]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.55 }}
          >
            The Universe of Design
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
