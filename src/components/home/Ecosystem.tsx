import Link from "next/link";
import { ecosystemChain } from "@/config/content";
import { getUniverse } from "@/config/universes";
import { UniverseGlyph } from "@/components/universe/UniverseGlyph";
import { Reveal, TextReveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";

/** Cross-universe creation: one idea travelling through all five universes. */
export function Ecosystem() {
  return (
    <section aria-labelledby="ecosystem-title" className="relative overflow-hidden border-y border-line bg-ink-900 section-y">
      <div className="container-yuga">
        <div className="grid gap-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <SectionLabel index="03" label="Connected creation" />
            <TextReveal
              id="ecosystem-title"
              as="h2"
              text={"One idea.\nEvery universe."}
              className="mt-8 font-display text-display-lg font-light text-ivory"
            />
          </div>
          <p className="text-ivory/65 text-measure md:col-span-5">
            In YUGA, a creation is never a dead end. Carry the aesthetic of one design into the next universe and
            build a world that belongs together.
          </p>
        </div>

        <ol className="relative mt-20 grid gap-px overflow-hidden rounded-[var(--radius-soft)] border border-line bg-line md:grid-cols-5">
          {ecosystemChain.map((link, i) => {
            const u = getUniverse(link.universe)!;
            return (
              <Reveal as="li" key={u.slug} delay={i * 0.08} className="group relative bg-ink-900">
                <Link href={`/universes/${u.slug}`} className="flex h-full flex-col p-7 transition-colors duration-500 hover:bg-ink-800">
                  <div className="flex items-center justify-between">
                    <span className="eyebrow tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <UniverseGlyph slug={u.slug} className="h-9 w-9 transition-transform duration-700 group-hover:rotate-12" />
                  </div>
                  <p className="mt-10 font-display text-3xl font-light leading-tight text-ivory">{link.step}</p>
                  <p className="eyebrow eyebrow-gold mt-auto pt-8">{u.name}</p>
                </Link>
                {i < ecosystemChain.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute -bottom-px left-1/2 z-10 h-3 w-px bg-gold md:-right-px md:bottom-auto md:left-auto md:top-1/2 md:h-px md:w-3"
                  />
                )}
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
