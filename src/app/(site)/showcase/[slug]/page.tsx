import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getProject, projects } from "@/config/projects";
import { absoluteUrl, siteConfig } from "@/config/site";
import { ProjectVisual } from "@/components/portfolio/ProjectVisual";
import { ConceptBadge } from "@/components/ui/SectionLabel";
import { Reveal, TextReveal } from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { JsonLd, pageMetadata } from "@/lib/seo";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return pageMetadata({
    title: `${project.name} — ${project.industry}${project.isConcept ? " (Concept)" : ""}`,
    description: project.summary,
    path: `/showcase/${project.slug}`,
  });
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const i = projects.findIndex((p) => p.slug === project.slug);
  const next = projects[(i + 1) % projects.length];

  return (
    <article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: project.name,
          about: project.industry,
          description: project.summary,
          url: absoluteUrl(`/showcase/${project.slug}`),
          creator: { "@type": "Organization", name: siteConfig.name },
          ...(project.isConcept ? { genre: "Concept demonstration" } : {}),
        }}
      />

      <header className="pt-[calc(var(--nav-h)+4rem)]">
        <div className="container-yuga">
          <Link
            href="/showcase"
            className="group inline-flex items-center gap-2 font-sans text-[11px] uppercase tracking-[0.24em] text-mist transition-colors hover:text-ivory"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" aria-hidden strokeWidth={1.5} />
            Showcase
          </Link>
          <div className="mt-12 flex flex-wrap items-center gap-4">
            <span className="eyebrow eyebrow-gold">{project.industry}</span>
            {project.isConcept && <ConceptBadge />}
          </div>
          <TextReveal
            as="h1"
            immediate
            text={project.name}
            className="mt-6 font-display text-display-xl font-light text-ivory"
          />
          <p className="mt-8 max-w-2xl text-lede text-ivory/70">{project.summary}</p>
        </div>
      </header>

      <div className="container-yuga mt-16">
        <Reveal>
          <ProjectVisual
            project={project}
            className="aspect-[16/10] rounded-[var(--radius-soft)] border border-line md:aspect-[16/8]"
          />
        </Reveal>
        {project.isConcept && (
          <p className="mt-4 text-xs text-mist">
            Concept demonstration — a self-initiated exploration by YUGA. Not a client engagement; no client
            results are implied.
          </p>
        )}
      </div>

      <section aria-label="Project facts" className="container-yuga mt-20">
        <dl className="grid gap-10 border-y border-line py-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="eyebrow">Industry</dt>
            <dd className="mt-3 text-ivory">{project.industry}</dd>
          </div>
          <div>
            <dt className="eyebrow">Services</dt>
            <dd className="mt-3 text-ivory">{project.services.join(", ")}</dd>
          </div>
          <div>
            <dt className="eyebrow">Technology</dt>
            <dd className="mt-3 text-ivory">{project.stack.join(", ")}</dd>
          </div>
          <div>
            <dt className="eyebrow">Year</dt>
            <dd className="mt-3 text-ivory">{project.year}</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="objectives" className="container-yuga section-y grid gap-12 lg:grid-cols-12">
        <h2 id="objectives" className="font-display text-display-md font-light text-ivory lg:col-span-4">
          Objectives
        </h2>
        <ol className="lg:col-span-7 lg:col-start-6">
          {project.objectives.map((o, idx) => (
            <Reveal as="li" key={o} delay={idx * 0.06} className="flex gap-6 border-b border-line py-6 first:pt-0">
              <span className="eyebrow eyebrow-gold pt-2 tabular-nums">0{idx + 1}</span>
              <span className="font-display text-2xl leading-snug text-ivory">{o}</span>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="bg-ink-900 section-y">
        <div className="container-yuga grid gap-16 md:grid-cols-2">
          <Reveal>
            <h2 className="eyebrow eyebrow-gold">Design approach</h2>
            <p className="mt-6 font-display text-3xl font-light leading-snug text-ivory">{project.designApproach}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="eyebrow eyebrow-gold">Development approach</h2>
            <p className="mt-6 text-lede text-ivory/75">{project.developmentApproach}</p>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="outcome" className="container-yuga section-y">
        <div className="mx-auto max-w-3xl text-center">
          <h2 id="outcome" className="eyebrow eyebrow-gold">
            {project.isConcept ? "Intended outcome" : "Final outcome"}
          </h2>
          <p className="editorial-italic mt-8 text-3xl leading-snug text-ivory md:text-4xl">{project.outcome}</p>
          <div className="mt-12 flex justify-center">
            <ButtonLink href="/contact" size="lg" icon>
              Start a Similar Project
            </ButtonLink>
          </div>
        </div>
      </section>

      <nav aria-label="Next project" className="border-t border-line">
        <Link href={`/showcase/${next.slug}`} className="group container-yuga flex items-center justify-between gap-6 py-16">
          <div>
            <span className="eyebrow">Next project</span>
            <p className="mt-4 font-display text-display-md font-light text-ivory transition-colors duration-500 group-hover:text-gold">
              {next.name}
            </p>
          </div>
          <ArrowUpRight
            aria-hidden
            className="h-10 w-10 shrink-0 text-gold transition-transform duration-700 group-hover:-translate-y-1 group-hover:translate-x-1"
            strokeWidth={1}
          />
        </Link>
      </nav>
    </article>
  );
}
