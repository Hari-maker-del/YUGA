"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SceneMount } from "@/components/universe/SceneMount";
import { ButtonLink } from "@/components/ui/Button";
import { Emblem, Wordmark } from "@/components/ui/Emblem";
import { ease } from "@/lib/motion";

/**
 * Home hero + brand introduction share one pinned viewport. As the visitor
 * scrolls, the camera travels through the universe (progress ref → R3F),
 * the hero composition recedes and the introduction surfaces.
 */
export function Hero() {
  const wrapper = useRef<HTMLDivElement>(null);
  const heroContent = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const cue = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: wrapper.current,
          start: "top top",
          end: "bottom bottom",
          scrub: reduce ? true : 0.6,
          onUpdate: (self) => {
            progress.current = self.progress;
          },
        },
      });
      tl.to(cue.current, { autoAlpha: 0, duration: 0.08 }, 0)
        .to(
          heroContent.current,
          { autoAlpha: 0, y: reduce ? 0 : -80, filter: reduce ? "none" : "blur(6px)", duration: 0.3 },
          0.04,
        )
        .fromTo(scrim.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, 0.36)
        .fromTo(
          intro.current,
          { autoAlpha: 0, y: reduce ? 0 : 60 },
          { autoAlpha: 1, y: 0, duration: 0.25 },
          0.42,
        )
        .to(intro.current, { autoAlpha: 1, duration: 0.33 }, 0.67);
    }, wrapper);
    return () => ctx.revert();
  }, [reduce]);

  const enter = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 1.4, ease: ease.cinematic, delay },
        };

  return (
    <div ref={wrapper} className="relative h-[260vh]">
      <section aria-labelledby="hero-title" className="sticky top-0 h-svh min-h-[620px] overflow-hidden">
        <SceneMount variant="hero" progress={progress} />

        {/* Legibility vignette: keeps type readable over any part of the scene */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgb(5_5_5/0.75)_100%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-void via-void/60 to-transparent"
        />

        <div ref={heroContent} className="container-yuga pointer-events-none relative flex h-full flex-col pb-10 pt-[calc(var(--nav-h)+2rem)]">
          <motion.div {...enter(1.25)} className="flex items-center justify-center gap-3">
            <Emblem className="h-5 w-auto" />
            <span className="eyebrow eyebrow-gold">The Universe of Design</span>
          </motion.div>

          <div className="flex flex-1 items-center justify-center">
            <motion.div
              className="w-[clamp(260px,64vw,880px)] [filter:drop-shadow(0_0_60px_rgb(5_5_5/0.95))]"
              initial={reduce ? false : { opacity: 0, scale: 1.08, filter: "blur(10px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              transition={{ duration: 2.2, ease: ease.cinematic, delay: 0.95 }}
            >
              {/* Brand wordmark; the h1 below carries the page's text heading. */}
              <Wordmark priority decorative className="h-auto w-full opacity-95" />
            </motion.div>
          </div>

          <div className="pointer-events-auto grid items-end gap-8 md:grid-cols-12">
            <div className="md:col-span-7 lg:col-span-6">
              <motion.h1
                id="hero-title"
                {...enter(1.4)}
                className="font-display text-display-md font-light text-ivory"
              >
                Imagine. Create.
                <br />
                <span className="editorial-italic text-gold">Explore.</span>
              </motion.h1>
              <motion.p {...enter(1.55)} className="mt-5 max-w-md text-[15px] leading-relaxed text-ivory/70">
                An AI-powered creative ecosystem of five universes — Fashion, Architecture, Accessories, Interior
                and Digital — connected by one account, one library and one creative intelligence.
              </motion.p>
            </div>
            <motion.div
              {...enter(1.7)}
              className="flex flex-wrap gap-3 md:col-span-5 md:justify-end lg:col-span-6"
            >
              <ButtonLink href="/signup" size="lg" icon>
                Enter YUGA
              </ButtonLink>
              <ButtonLink href="/#universes" variant="outline" size="lg">
                Explore the Universes
              </ButtonLink>
            </motion.div>
          </div>
        </div>

        <div
          ref={cue}
          aria-hidden
          className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex"
        >
          <span className="eyebrow text-[9px]">Scroll</span>
          <span className="relative h-12 w-px overflow-hidden bg-line">
            <span className="absolute inset-0 bg-gold [animation:yuga-scroll-cue_2.4s_var(--ease-gentle)_infinite]" />
          </span>
        </div>

        <div
          ref={scrim}
          aria-hidden
          className="pointer-events-none invisible absolute inset-0 bg-[linear-gradient(90deg,rgb(5_5_5/0.55),rgb(5_5_5/0.35)_45%,rgb(5_5_5/0.7))] opacity-0"
        />

        {/* C. Brand introduction — surfaces from the universe as you scroll */}
        <div
          ref={intro}
          className="invisible absolute inset-0 flex items-center opacity-0"
          aria-labelledby="intro-title"
          role="region"
        >
          <div className="container-yuga grid gap-10 md:grid-cols-12">
            <div className="md:col-span-7">
              <p className="eyebrow eyebrow-gold mb-8">01 — The ecosystem</p>
              <h2 id="intro-title" className="font-display text-display-lg font-light text-ivory">
                One platform.
                <br />
                <span className="editorial-italic text-ivory/70">Five universes.</span>
              </h2>
            </div>
            <div className="flex items-end md:col-span-5">
              <p className="text-lede text-ivory/75 text-measure">
                YUGA exists to democratise creativity. Whatever you can imagine — a gown, a villa, a ring, a room or
                a digital product — you can shape it here, without professional training, and carry it from one
                universe into the next.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
