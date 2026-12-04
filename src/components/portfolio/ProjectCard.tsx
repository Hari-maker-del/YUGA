import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/types";
import { cn } from "@/lib/cn";
import { ConceptBadge } from "@/components/ui/SectionLabel";
import { ProjectVisual } from "./ProjectVisual";

type ProjectCardProps = {
  project: Project;
  index?: number;
  aspect?: string;
  className?: string;
  headingLevel?: "h3" | "h2";
};

export function ProjectCard({
  project,
  index,
  aspect = "aspect-[4/3]",
  className,
  headingLevel = "h3",
}: ProjectCardProps) {
  const Heading = headingLevel;
  return (
    <article className={cn("group relative", className)}>
      <Link href={`/showcase/${project.slug}`} className="block" aria-label={`View project: ${project.name}`}>
        <div className="relative overflow-hidden rounded-[var(--radius-soft)] border border-line">
          <ProjectVisual project={project} className={aspect} />
          {project.isConcept && <ConceptBadge className="absolute left-4 top-4" />}
          <span
            aria-hidden
            className="absolute bottom-4 right-4 flex h-11 w-11 translate-y-2 items-center justify-center rounded-full bg-ivory text-void opacity-0 transition-all duration-700 ease-[var(--ease-cinematic)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
          >
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
          </span>
        </div>
      </Link>
      <div className="mt-6 grid grid-cols-[auto_1fr] gap-x-5">
        {index !== undefined && (
          <span className="eyebrow eyebrow-gold pt-1.5 tabular-nums">{String(index + 1).padStart(2, "0")}</span>
        )}
        <div className={index === undefined ? "col-span-2" : undefined}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <Heading className="font-display text-3xl font-light text-ivory transition-colors duration-500 group-hover:text-gold">
              <Link href={`/showcase/${project.slug}`} tabIndex={-1}>
                {project.name}
              </Link>
            </Heading>
            <span className="eyebrow">{project.industry}</span>
          </div>
          <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-ivory/65">{project.summary}</p>
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Services provided">
            {project.services.map((s) => (
              <li key={s} className="rounded-full border border-line px-3 py-1 text-[11px] text-mist">
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
