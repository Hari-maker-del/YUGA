"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";
import { processSteps } from "@/config/content";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { TextReveal } from "@/components/ui/Reveal";

/**
 * How YUGA works — a vertical orbit-line timeline. A gold thread draws
 * itself as the visitor scrolls; each step's node ignites as the thread
 * reaches it.
 */
export function Process({
  index = "04",
  label = "How It Works",
  title = "How YUGA\nworks.",
  lede = "One creative loop, shared by every universe. Each step stays in your hands — and YUGA only charges for results it delivers.",
}: {
  index?: string;
  label?: string;
  title?: string;
  lede?: string;
} = {}) {
  const root = useRef<HTMLElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      if (reduce) {
        gsap.set(thread.current, { scaleY: 1 });
        gsap.set(".process-node", { backgroundColor: "#d6b77a" });
        return;
      }
      gsap.fromTo(
        thread.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: ".process-list", start: "top 65%", end: "bottom 65%", scrub: 0.4 },
        },
      );
      gsap.utils.toArray<HTMLElement>(".process-step").forEach((step) => {
        gsap.fromTo(
          step.querySelector(".process-node"),
          { backgroundColor: "#050505", scale: 0.8 },
          {
            backgroundColor: "#d6b77a",
            scale: 1,
            scrollTrigger: { trigger: step, start: "top 65%", toggleActions: "play none none reverse" },
            duration: 0.5,
          },
        );
        gsap.fromTo(
          step.querySelector(".process-body"),
          { autoAlpha: 0.25, x: 16 },
          {
            autoAlpha: 1,
            x: 0,
            duration: 1,
            ease: "expo.out",
            scrollTrigger: { trigger: step, start: "top 70%", toggleActions: "play none none reverse" },
          },
        );
      });
    }, root);
    return () => ctx.revert();
  }, [reduce]);

  return (
    <section ref={root} aria-labelledby="process-title" className="relative bg-void section-y">
      <div className="container-yuga grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--nav-h)+4rem)]">
            <SectionLabel index={index} label={label} />
            <TextReveal
              id="process-title"
              as="h2"
              text={title}
              className="mt-8 font-display text-display-lg font-light text-ivory"
            />
            <p className="mt-8 text-ivory/60 text-measure">{lede}</p>
          </div>
        </div>

        <ol className="process-list relative lg:col-span-6 lg:col-start-7">
          <div aria-hidden className="absolute bottom-6 left-[7px] top-6 w-px bg-line" />
          <div
            ref={thread}
            aria-hidden
            className="absolute bottom-6 left-[7px] top-6 w-px origin-top bg-gradient-to-b from-gold via-gold to-gold/20"
          />
          {processSteps.map((step) => (
            <li key={step.index} className="process-step relative grid grid-cols-[15px_1fr] gap-8 pb-16 last:pb-0">
              <span
                aria-hidden
                className="process-node relative z-10 mt-3 h-[15px] w-[15px] rounded-full border border-gold bg-void"
              />
              <div className="process-body">
                <span className="eyebrow eyebrow-gold tabular-nums">{step.index}</span>
                <h3 className="mt-2 font-display text-5xl font-light text-ivory">{step.title}</h3>
                <p className="mt-4 text-lg text-ivory/80">{step.body}</p>
                <p className="mt-2 max-w-md text-[15px] text-mist">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
