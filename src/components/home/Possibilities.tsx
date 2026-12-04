import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { universes } from "@/config/universes";
import { UniverseGlyph } from "@/components/universe/UniverseGlyph";
import { Reveal, TextReveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ButtonLink } from "@/components/ui/Button";

/**
 * Creative possibilities — real example briefs for each universe that open
 * the workspace pre-filled. Deliberately shows prompts, not fabricated
 * "AI results".
 */
export function Possibilities({ index = "05" }: { index?: string }) {
  return (
    <section aria-labelledby="possibilities-title" className="relative bg-void section-y">
      <div className="container-yuga">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <SectionLabel index={index} label="Creative possibilities" />
            <TextReveal
              id="possibilities-title"
              as="h2"
              text={"What will you\nimagine first?"}
              className="mt-8 font-display text-display-lg font-light text-ivory"
            />
          </div>
          <div className="max-w-sm">
            <p className="text-[15px] text-ivory/60">
              Start from a brief below — it opens the right workspace with your idea ready to refine.
            </p>
            <div className="mt-6">
              <ButtonLink href="/showcase" variant="outline" icon>
                Visit the Showcase
              </ButtonLink>
            </div>
          </div>
        </div>

        <div className="mt-16 divide-y divide-line border-y border-line">
          {universes.map((u) => (
            <Reveal key={u.slug} delay={0.05} className="grid gap-6 py-10 md:grid-cols-12 md:items-start">
              <div className="flex items-center gap-4 md:col-span-3">
                <UniverseGlyph slug={u.slug} className="h-10 w-10" />
                <div>
                  <p className="eyebrow tabular-nums">{u.index}</p>
                  <h3 className="font-display text-3xl font-light text-ivory">{u.name}</h3>
                </div>
              </div>
              <ul className="grid gap-3 md:col-span-9 md:grid-cols-3">
                {u.workspace.examples.map((ex) => (
                  <li key={ex}>
                    <Link
                      href={`/dashboard/${u.slug}/create?prompt=${encodeURIComponent(ex)}`}
                      className="group flex h-full items-start justify-between gap-4 rounded-[var(--radius-soft)] border border-line p-5 text-[15px] leading-snug text-ivory/80 transition-colors duration-500 hover:border-gold/50 hover:text-ivory"
                    >
                      <span className="editorial-italic">“{ex}”</span>
                      <ArrowUpRight
                        aria-hidden
                        className="mt-1 h-4 w-4 shrink-0 text-gold/70 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        strokeWidth={1.4}
                      />
                      <span className="sr-only"> — try this in the {u.name} dashboard</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
