import Link from "next/link";
import type { Service } from "@/types";
import { getProjectsBySlugs } from "@/config/projects";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { ConceptBadge } from "@/components/ui/SectionLabel";
import { ProjectVisual } from "@/components/portfolio/ProjectVisual";
import { ServiceGlyph } from "./ServiceGlyph";
import { cn } from "@/lib/cn";

const projectTypeFor: Record<Service["slug"], string> = {
  "web-experiences": "Website Development",
  "e-commerce": "E-Commerce",
  "digital-products": "Web Application",
  "ui-ux-design": "UI/UX Design",
  "brand-identity": "Branding",
  "creative-technology": "Other",
};

/** A lit celestial body, CSS-only, tinted by the service's planet look. */
function ServiceOrb({ service }: { service: Service }) {
  const { color, accent } = service.look;
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[460px]" aria-hidden="true">
      <div className="absolute inset-[4%] rounded-full border border-line" />
      <div className="absolute inset-[-6%] rounded-full border border-line/60 [transform:rotateX(72deg)_rotateZ(-18deg)]" />
      <div
        className="absolute inset-[18%] rounded-full"
        style={{
          background: `radial-gradient(circle at 30% 28%, ${accent}55, transparent 42%), radial-gradient(circle at 70% 78%, #000 10%, transparent 60%), radial-gradient(circle at 40% 40%, ${color}, #070707 78%)`,
          boxShadow: `-24px -18px 90px -30px ${accent}66, inset 10px 8px 40px ${accent}22`,
        }}
      />
      <ServiceGlyph slug={service.slug} className="absolute inset-0 h-full w-full text-gold/40" />
      <span className="absolute right-[6%] top-[10%] font-display text-[clamp(4rem,9vw,7.5rem)] font-light leading-none text-ivory/[0.07]">
        {service.index}
      </span>
    </div>
  );
}

export function ServiceSection({ service, flip }: { service: Service; flip: boolean }) {
  const related = getProjectsBySlugs(service.relatedProjects);
  return (
    <section
      id={service.slug}
      aria-labelledby={`${service.slug}-title`}
      className="scroll-mt-[var(--nav-h)] overflow-x-clip border-t border-line section-y"
    >
      <div className="container-yuga">
        <div className="grid items-center gap-14 lg:grid-cols-12">
          <Reveal className={cn("lg:col-span-5", flip && "lg:order-2 lg:col-start-8")}>
            <ServiceOrb service={service} />
          </Reveal>

          <div className={cn("lg:col-span-6", flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-7")}>
            <p className="eyebrow eyebrow-gold tabular-nums">
              {service.index} — {service.planetName}
            </p>
            <h2 id={`${service.slug}-title`} className="mt-6 font-display text-display-md font-light text-ivory">
              {service.name}
            </h2>
            <p className="editorial-italic mt-4 text-2xl text-gold/90">{service.tagline}</p>
            <p className="mt-8 text-lede text-ivory/70">{service.description}</p>
          </div>
        </div>

        <div className="mt-20 grid gap-12 border-t border-line pt-12 md:grid-cols-3">
          <Reveal>
            <h3 className="eyebrow">Deliverables</h3>
            <ul className="mt-6 space-y-3">
              {service.deliverables.map((d) => (
                <li key={d} className="flex gap-3 text-[15px] text-ivory/80">
                  <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-gold/70" />
                  {d}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.08}>
            <h3 className="eyebrow">Business benefits</h3>
            <ul className="mt-6 space-y-3">
              {service.benefits.map((b) => (
                <li key={b} className="font-display text-xl leading-snug text-ivory">
                  {b}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.16}>
            <h3 className="eyebrow">Technologies</h3>
            <ul className="mt-6 flex flex-wrap gap-2">
              {service.technologies.map((t) => (
                <li key={t} className="rounded-full border border-line-strong px-3 py-1.5 text-xs text-silver">
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-10">
              <ButtonLink
                href={`/contact?type=${encodeURIComponent(projectTypeFor[service.slug])}`}
                variant="outline"
                icon
              >
                Discuss a Project
              </ButtonLink>
            </div>
          </Reveal>
        </div>

        {related.length > 0 && (
          <div className="mt-16">
            <h3 className="eyebrow">Related work</h3>
            <ul className="mt-6 grid gap-6 sm:grid-cols-2">
              {related.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/work/${p.slug}`}
                    className="group flex items-center gap-5 rounded-[var(--radius-soft)] border border-line p-3 transition-colors duration-500 hover:border-gold/50"
                  >
                    <ProjectVisual project={p} className="aspect-[4/3] w-32 shrink-0 rounded-[4px]" />
                    <div className="min-w-0">
                      <p className="font-display text-2xl text-ivory transition-colors group-hover:text-gold">
                        {p.name}
                      </p>
                      <p className="mt-1 text-xs text-mist">{p.industry}</p>
                      {p.isConcept && <ConceptBadge className="mt-3" />}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
