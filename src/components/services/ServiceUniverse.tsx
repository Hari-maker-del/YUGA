"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/config/services";
import { useQualityTier } from "@/hooks/useQualityTier";
import { useMediaQuery, usePrefersReducedMotion } from "@/hooks/useReducedMotion";
import { useSceneActivity } from "@/hooks/useSceneActivity";
import { CelestialFallback } from "@/components/universe/CelestialFallback";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { TextReveal } from "@/components/ui/Reveal";
import { ServiceGlyph } from "./ServiceGlyph";
import { cn } from "@/lib/cn";
import { ease } from "@/lib/motion";

// Loaded only when this section is near the viewport.
const ServiceUniverseScene = dynamic(() => import("@/scenes/ServiceUniverseScene"), { ssr: false });

/** D. Our Universe — interactive solar system of services. */
export function ServiceUniverse() {
  const stage = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<string>(services[0].slug);
  const [hovered, setHovered] = useState<string | null>(null);
  const tier = useQualityTier();
  const reduced = usePrefersReducedMotion();
  const near = useSceneActivity(stage, "400px");
  const compact = !useMediaQuery("(min-width: 1024px)");
  const [mounted, setMounted] = useState(false);
  if (near && !mounted) setMounted(true); // lazy-mount once, then keep (just pause)

  const current = services.find((s) => s.slug === selected) ?? services[0];
  const canRender = tier !== null && tier !== "static";

  return (
    <section id="universe" aria-labelledby="universe-title" className="relative bg-void section-y">
      <div className="container-yuga">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <SectionLabel index="02" label="Our Universe" />
            <TextReveal
              id="universe-title"
              as="h2"
              text={"Six disciplines.\nOne universe."}
              className="mt-8 font-display text-display-lg font-light text-ivory"
            />
          </div>
          <p className="text-ivory/65 text-measure md:col-span-5">
            Every planet in our universe is a discipline we master. Select one to explore how it can move your
            business forward.
          </p>
        </div>
      </div>

      <div className="container-yuga mt-14">
        <div className="relative grid overflow-hidden rounded-[var(--radius-soft)] border border-line lg:grid-cols-12">
          {/* 3D stage */}
          <div
            ref={stage}
            className="relative h-[58svh] min-h-[380px] lg:col-span-8 lg:h-[72svh] lg:max-h-[760px]"
            aria-hidden="true"
          >
            <CelestialFallback variant="hero" />
            {canRender && mounted && (
              <div className="absolute inset-0">
                <ServiceUniverseScene
                  tier={tier}
                  active={near}
                  reducedMotion={reduced}
                  selectedId={selected}
                  hoveredId={hovered}
                  onSelect={setSelected}
                  onHover={setHovered}
                  compact={compact}
                />
              </div>
            )}
            <p className="eyebrow pointer-events-none absolute bottom-5 left-5 hidden lg:block">
              {canRender ? "Hover a planet · Click to explore" : "Select a discipline"}
            </p>
          </div>

          {/* Editorial panel */}
          <div className="relative flex flex-col border-t border-line bg-ink-900 lg:col-span-4 lg:border-l lg:border-t-0">
            <div
              role="tablist"
              aria-label="Services"
              aria-orientation="horizontal"
              className="grid grid-cols-3 border-b border-line sm:grid-cols-6"
            >
              {services.map((s) => {
                const active = s.slug === selected;
                return (
                  <button
                    key={s.slug}
                    role="tab"
                    id={`tab-${s.slug}`}
                    aria-selected={active}
                    aria-controls="service-panel"
                    tabIndex={active ? 0 : -1}
                    onClick={() => setSelected(s.slug)}
                    onMouseEnter={() => setHovered(s.slug)}
                    onMouseLeave={() => setHovered(null)}
                    onKeyDown={(e) => {
                      const i = services.findIndex((x) => x.slug === selected);
                      let next = -1;
                      if (e.key === "ArrowRight") next = (i + 1) % services.length;
                      if (e.key === "ArrowLeft") next = (i - 1 + services.length) % services.length;
                      if (e.key === "Home") next = 0;
                      if (e.key === "End") next = services.length - 1;
                      if (next >= 0) {
                        e.preventDefault();
                        setSelected(services[next].slug);
                        document.getElementById(`tab-${services[next].slug}`)?.focus();
                      }
                    }}
                    className={cn(
                      "relative flex h-14 flex-col items-center justify-center gap-1 border-line transition-colors duration-500 [&:not(:last-child)]:border-r",
                      active ? "bg-ink-700 text-gold" : "text-mist hover:text-ivory",
                    )}
                  >
                    <span className="font-sans text-[10px] tracking-[0.2em] tabular-nums">{s.index}</span>
                    <span className="sr-only">{s.planetName}</span>
                    {active && <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-gold" />}
                  </button>
                );
              })}
            </div>

            <div
              id="service-panel"
              role="tabpanel"
              aria-labelledby={`tab-${current.slug}`}
              aria-live="polite"
              className="flex flex-1 flex-col p-7 sm:p-9"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.slug}
                  initial={reduced ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.6, ease: ease.cinematic }}
                  className="flex flex-1 flex-col"
                >
                  <div className="flex items-center justify-between">
                    <span className="eyebrow eyebrow-gold">Planet {current.index}</span>
                    <ServiceGlyph slug={current.slug} className="h-10 w-10" />
                  </div>
                  <h3 className="mt-8 font-display text-4xl font-light leading-tight text-ivory">
                    {current.planetName}
                  </h3>
                  <p className="editorial-italic mt-3 text-lg text-gold/90">{current.tagline}</p>
                  <p className="mt-6 text-[15px] leading-relaxed text-ivory/70">{current.summary}</p>
                  <ul className="mt-7 space-y-2.5 border-t border-line pt-6">
                    {current.deliverables.slice(0, 4).map((d) => (
                      <li key={d} className="flex gap-3 text-sm text-ivory/70">
                        <span aria-hidden className="mt-2 h-px w-3 shrink-0 bg-gold/60" />
                        {d}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/services#${current.slug}`}
                    className="group mt-auto inline-flex items-center gap-2 pt-8 font-sans text-[11px] uppercase tracking-[0.24em] text-ivory transition-colors hover:text-gold"
                  >
                    Explore {current.planetName}
                    <ArrowUpRight
                      aria-hidden
                      className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      strokeWidth={1.5}
                    />
                  </Link>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
