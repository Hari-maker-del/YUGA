"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { universes, type UniverseSlug } from "@/config/universes";
import { useQualityTier } from "@/hooks/useQualityTier";
import { useMediaQuery, usePrefersReducedMotion } from "@/hooks/useReducedMotion";
import { useSceneActivity } from "@/hooks/useSceneActivity";
import { CelestialFallback } from "./CelestialFallback";
import { UniverseGlyph } from "./UniverseGlyph";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { TextReveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/cn";
import { ease } from "@/lib/motion";

// Loaded only when this section is near the viewport.
const UniverseSystemScene = dynamic(() => import("@/scenes/UniverseSystemScene"), { ssr: false });

/** The five universes as an interactive solar system, with an editorial panel. */
export function UniverseNavigator({
  index = "02",
  heading = "Five universes.\nOne creative intelligence.",
}: {
  index?: string;
  heading?: string;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<UniverseSlug>(universes[0].slug);
  const [hovered, setHovered] = useState<string | null>(null);
  const tier = useQualityTier();
  const reduced = usePrefersReducedMotion();
  const near = useSceneActivity(stage, "400px");
  const compact = !useMediaQuery("(min-width: 1024px)");
  const [mounted, setMounted] = useState(false);
  if (near && !mounted) setMounted(true); // lazy-mount once, then keep (just pause)

  const current = universes.find((u) => u.slug === selected) ?? universes[0];
  const canRender = tier !== null && tier !== "static";

  return (
    <section id="universes" aria-labelledby="universes-title" className="relative bg-void section-y">
      <div className="container-yuga">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <SectionLabel index={index} label="The Five Universes" />
            <TextReveal
              id="universes-title"
              as="h2"
              text={heading}
              className="mt-8 font-display text-display-lg font-light text-ivory"
            />
          </div>
          <p className="text-ivory/65 text-measure md:col-span-5">
            Each planet is a specialised creative universe with its own tools, vocabulary and workflow — all orbiting
            one account, one library and one wallet. Select a universe to explore it.
          </p>
        </div>
      </div>

      <div className="container-yuga mt-14">
        <div className="relative grid overflow-hidden rounded-[var(--radius-soft)] border border-line lg:grid-cols-12">
          <div
            ref={stage}
            className="relative h-[58svh] min-h-[380px] lg:col-span-8 lg:h-[72svh] lg:max-h-[760px]"
            aria-hidden="true"
          >
            <CelestialFallback variant="hero" />
            {canRender && mounted && (
              <div className="absolute inset-0">
                <UniverseSystemScene
                  tier={tier}
                  active={near}
                  reducedMotion={reduced}
                  selectedId={selected}
                  hoveredId={hovered}
                  onSelect={(id) => setSelected(id as UniverseSlug)}
                  onHover={setHovered}
                  compact={compact}
                />
              </div>
            )}
            <p className="eyebrow pointer-events-none absolute bottom-5 left-5 hidden lg:block">
              {canRender ? "Hover a planet · Click to explore" : "Select a universe"}
            </p>
          </div>

          <div className="relative flex flex-col border-t border-line bg-ink-900 lg:col-span-4 lg:border-l lg:border-t-0">
            <div role="tablist" aria-label="Universes" className="grid grid-cols-5 border-b border-line">
              {universes.map((u, i) => {
                const active = u.slug === selected;
                return (
                  <button
                    key={u.slug}
                    role="tab"
                    id={`tab-${u.slug}`}
                    aria-selected={active}
                    aria-controls="universe-panel"
                    tabIndex={active ? 0 : -1}
                    title={u.name}
                    onClick={() => setSelected(u.slug)}
                    onMouseEnter={() => setHovered(u.slug)}
                    onMouseLeave={() => setHovered(null)}
                    onKeyDown={(e) => {
                      let next = -1;
                      if (e.key === "ArrowRight") next = (i + 1) % universes.length;
                      if (e.key === "ArrowLeft") next = (i - 1 + universes.length) % universes.length;
                      if (e.key === "Home") next = 0;
                      if (e.key === "End") next = universes.length - 1;
                      if (next >= 0) {
                        e.preventDefault();
                        setSelected(universes[next].slug);
                        document.getElementById(`tab-${universes[next].slug}`)?.focus();
                      }
                    }}
                    className={cn(
                      "relative flex h-16 flex-col items-center justify-center gap-1 border-line transition-colors duration-500 [&:not(:last-child)]:border-r",
                      active ? "bg-ink-700 text-gold" : "text-mist hover:text-ivory",
                    )}
                  >
                    <UniverseGlyph slug={u.slug} className={cn("h-5 w-5", !active && "text-current")} />
                    <span className="font-sans text-[9px] tracking-[0.2em] tabular-nums">{u.index}</span>
                    <span className="sr-only">{u.name}</span>
                    {active && <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-gold" />}
                  </button>
                );
              })}
            </div>

            <div
              id="universe-panel"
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
                  <span className="eyebrow eyebrow-gold">Universe {current.index}</span>
                  <h3 className="mt-6 font-display text-5xl font-light leading-none text-ivory">{current.name}</h3>
                  <p className="editorial-italic mt-3 text-lg text-gold/90">{current.motto}.</p>
                  <p className="mt-6 text-[15px] leading-relaxed text-ivory/70">{current.summary}</p>
                  <ul className="mt-7 space-y-2.5 border-t border-line pt-6">
                    {current.capabilities.slice(0, 4).map((c) => (
                      <li key={c} className="flex gap-3 text-sm text-ivory/70">
                        <span aria-hidden className="mt-2 h-px w-3 shrink-0 bg-gold/60" />
                        {c}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-8">
                    <Link
                      href={`/universes/${current.slug}`}
                      className="group inline-flex items-center gap-2 font-sans text-[11px] uppercase tracking-[0.24em] text-ivory transition-colors hover:text-gold"
                    >
                      Discover {current.name}
                      <ArrowUpRight
                        aria-hidden
                        className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        strokeWidth={1.5}
                      />
                    </Link>
                    <Link
                      href={`/dashboard/${current.slug}`}
                      className="font-sans text-[11px] uppercase tracking-[0.24em] text-mist transition-colors hover:text-ivory"
                    >
                      Enter dashboard
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
