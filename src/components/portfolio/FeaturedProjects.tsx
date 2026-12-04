import { projects } from "@/config/projects";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal, TextReveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ProjectCard } from "./ProjectCard";

/** E. Selected Creations — staggered editorial grid. */
export function FeaturedProjects() {
  return (
    <section id="work" aria-labelledby="work-title" className="relative bg-ink-900 section-y">
      <div className="container-yuga">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <SectionLabel index="03" label="Selected Creations" />
            <TextReveal
              id="work-title"
              as="h2"
              text="Selected Creations."
              className="mt-8 font-display text-display-lg font-light text-ivory"
            />
          </div>
          <div className="max-w-sm">
            <p className="text-[15px] text-ivory/60">
              Concept explorations across the industries we serve — each one a study in how premium design
              changes what a business can be online.
            </p>
            <div className="mt-6">
              <ButtonLink href="/work" variant="outline" icon>
                View All Work
              </ButtonLink>
            </div>
          </div>
        </div>

        <div className="mt-20 grid gap-x-10 gap-y-20 md:grid-cols-12">
          {projects.map((p, i) => {
            // Asymmetric rhythm: wide, narrow-offset, then two equal.
            const layout = [
              "md:col-span-7",
              "md:col-span-5 md:mt-40",
              "md:col-span-5",
              "md:col-span-7 md:-mt-24",
              "md:col-span-6",
              "md:col-span-6 md:mt-24",
            ][i % 6];
            const aspect = i % 3 === 1 ? "aspect-[4/5]" : "aspect-[4/3]";
            return (
              <Reveal key={p.slug} className={layout} delay={(i % 2) * 0.08}>
                <ProjectCard project={p} index={i} aspect={aspect} />
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
