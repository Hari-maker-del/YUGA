import type { ReactNode } from "react";
import { SceneMount } from "@/components/universe/SceneMount";
import { TextReveal } from "./Reveal";
import { SectionLabel } from "./SectionLabel";

type PageHeroProps = {
  label: string;
  title: string;
  lede?: ReactNode;
  children?: ReactNode;
  /** Show the ambient 3D universe behind the hero */
  universe?: boolean;
};

/** Shared hero for inner pages — same universe, quieter voice. */
export function PageHero({ label, title, lede, children, universe = true }: PageHeroProps) {
  return (
    <section className="relative flex min-h-[78svh] items-end overflow-hidden pb-20 pt-[calc(var(--nav-h)+5rem)] md:pb-28">
      {universe && <SceneMount variant="ambient" />}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-void via-void/70 to-transparent"
      />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-void to-transparent" />
      <div className="container-yuga relative">
        <SectionLabel label={label} />
        <TextReveal
          as="h1"
          immediate
          delay={0.2}
          text={title}
          className="mt-10 max-w-5xl font-display text-display-xl font-light text-ivory"
        />
        {lede && <div className="mt-10 max-w-xl text-lede text-ivory/70">{lede}</div>}
        {children}
      </div>
    </section>
  );
}
