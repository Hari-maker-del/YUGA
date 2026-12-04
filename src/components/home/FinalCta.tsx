import { SceneMount } from "@/components/universe/SceneMount";
import { ButtonLink } from "@/components/ui/Button";
import { TextReveal, Reveal } from "@/components/ui/Reveal";

/** H. Final CTA — a planet rising over the horizon. */
export function FinalCta({
  title = "Your Next Big Idea\nStarts Here.",
  text = "Let's create something extraordinary together.",
  ctaLabel = "Start Creating",
  ctaHref = "/signup",
}: {
  title?: string;
  text?: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  return (
    <section aria-labelledby="cta-title" className="relative flex min-h-[90svh] items-center overflow-hidden">
      <SceneMount variant="finale" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-void via-void/30 to-transparent"
      />
      <div className="container-yuga relative py-32 text-center">
        <p className="eyebrow eyebrow-gold">The next orbit is yours</p>
        <TextReveal
          id="cta-title"
          as="h2"
          text={title}
          className="mx-auto mt-8 max-w-5xl font-display text-display-xl font-light text-ivory"
        />
        <Reveal delay={0.3}>
          <p className="editorial-italic mx-auto mt-8 max-w-xl text-xl text-ivory/75">{text}</p>
          <div className="mt-12 flex justify-center">
            <ButtonLink href={ctaHref} size="lg" icon>
              {ctaLabel}
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
