import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Info } from "lucide-react";
import { getUniverse, universes, type Universe } from "@/config/universes";
import { services } from "@/config/services";
import { projects } from "@/config/projects";
import { PageHero } from "@/components/ui/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal, TextReveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { UniverseGlyph } from "@/components/universe/UniverseGlyph";
import { FinalCta } from "@/components/home/FinalCta";
import { ProjectCard } from "@/components/portfolio/ProjectCard";
import { absoluteUrl } from "@/config/site";
import { JsonLd, pageMetadata } from "@/lib/seo";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return universes.map((u) => ({ slug: u.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Params) {
  const u = getUniverse((await params).slug);
  if (!u) return {};
  return pageMetadata({ title: `${u.name} Universe`, description: `${u.motto}. ${u.summary}`, path: `/universes/${u.slug}` });
}

function Neighbours({ u }: { u: Universe }) {
  const i = universes.findIndex((x) => x.slug === u.slug);
  const prev = universes[(i - 1 + universes.length) % universes.length];
  const next = universes[(i + 1) % universes.length];
  return (
    <nav aria-label="Other universes" className="grid border-t border-line md:grid-cols-2">
      {[
        { u: prev, dir: "Previous universe", Icon: ArrowLeft },
        { u: next, dir: "Next universe", Icon: ArrowRight },
      ].map(({ u: x, dir, Icon }, k) => (
        <Link
          key={dir}
          href={`/universes/${x.slug}`}
          className={`group flex items-center gap-6 px-[var(--gutter)] py-14 transition-colors hover:bg-ink-900 ${k === 1 ? "md:flex-row-reverse md:border-l md:border-line md:text-right" : ""}`}
        >
          <Icon aria-hidden className="h-6 w-6 text-gold" strokeWidth={1} />
          <div>
            <span className="eyebrow">{dir}</span>
            <p className="mt-3 font-display text-4xl font-light text-ivory transition-colors group-hover:text-gold">{x.name}</p>
          </div>
        </Link>
      ))}
    </nav>
  );
}

export default async function UniversePage({ params }: Params) {
  const u = getUniverse((await params).slug);
  if (!u) notFound();
  const isDigital = u.slug === "digital";

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: `${u.name} Universe — YUGA`,
          description: u.summary,
          url: absoluteUrl(`/universes/${u.slug}`),
        }}
      />
      <PageHero label={`Universe ${u.index} · ${u.essence.join(" · ")}`} title={`${u.name}.\n${u.motto}.`} lede={u.description}>
        <div className="mt-12 flex flex-wrap gap-3">
          <ButtonLink href={`/dashboard/${u.slug}`} size="lg" icon>
            Enter the {u.name} dashboard
          </ButtonLink>
          <ButtonLink href="#capabilities" size="lg" variant="outline">
            What you can create
          </ButtonLink>
        </div>
      </PageHero>

      {/* Categories — the universe's vocabulary */}
      <section aria-labelledby="categories-title" className="section-y">
        <div className="container-yuga grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <UniverseGlyph slug={u.slug} className="h-20 w-20" />
            <SectionLabel index="01" label="The territory" className="mt-10" />
            <h2 id="categories-title" className="mt-6 font-display text-display-md font-light text-ivory">
              {u.headline}
            </h2>
            <p className="mt-6 text-ivory/60">Visual language: {u.identity.mood.toLowerCase()}.</p>
          </div>
          <div className="grid gap-px overflow-hidden rounded-[var(--radius-soft)] border border-line bg-line sm:grid-cols-2 lg:col-span-8">
            {u.categories.map((g) => (
              <Reveal key={g.group} className="bg-void p-8">
                <h3 className="eyebrow eyebrow-gold">{g.group}</h3>
                <ul className="mt-5 space-y-2">
                  {g.items.map((it) => (
                    <li key={it} className="font-display text-2xl font-light text-ivory/85">
                      {it}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities + roadmap, clearly separated */}
      <section id="capabilities" aria-labelledby="cap-title" className="scroll-mt-[var(--nav-h)] border-y border-line bg-ink-900 section-y">
        <div className="container-yuga grid gap-14 md:grid-cols-12">
          <div className="md:col-span-5">
            <SectionLabel index="02" label="Capabilities" />
            <TextReveal
              id="cap-title"
              as="h2"
              text={isDigital ? "From idea\nto plan." : "Create with\nprecision."}
              className="mt-8 font-display text-display-lg font-light text-ivory"
            />
          </div>
          <div className="md:col-span-7">
            <h3 className="eyebrow">Available now</h3>
            <ul className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {u.capabilities.map((c) => (
                <li key={c} className="flex gap-3 text-lg text-ivory">
                  <span aria-hidden className="mt-[0.7em] h-px w-4 shrink-0 bg-gold" />
                  {c}
                </li>
              ))}
            </ul>
            {u.roadmap.length > 0 && (
              <>
                <h3 className="eyebrow mt-14">On the roadmap — not yet available</h3>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {u.roadmap.map((r) => (
                    <li key={r} className="rounded-full border border-dashed border-line-strong px-4 py-2 text-sm text-mist">
                      {r}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {u.disclaimer && (
              <p className="mt-12 flex gap-3 rounded-[var(--radius-soft)] border border-gold/30 bg-gold/5 p-5 text-sm leading-relaxed text-ivory/80">
                <Info aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.5} />
                {u.disclaimer}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Workspace preview: real controls and example briefs */}
      <section aria-labelledby="workspace-title" className="section-y">
        <div className="container-yuga">
          <SectionLabel index="03" label="The workspace" />
          <h2 id="workspace-title" className="mt-8 max-w-3xl font-display text-display-md font-light text-ivory">
            You direct every detail.
          </h2>
          <div className="mt-14 grid gap-14 lg:grid-cols-12">
            <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-7">
              <div>
                <dt className="eyebrow">{u.workspace.categoryLabel}</dt>
                <dd className="mt-3 text-sm leading-relaxed text-ivory/70">
                  {u.workspace.categories.map((c) => c.label).join(" · ")}
                </dd>
              </div>
              {u.workspace.fields.map((f) => (
                <div key={f.id}>
                  <dt className="eyebrow">{f.label}</dt>
                  <dd className="mt-3 text-sm leading-relaxed text-ivory/70">
                    {f.kind === "text" ? f.placeholder : f.options.map((o) => o.label).join(" · ")}
                  </dd>
                </div>
              ))}
              {u.workspace.referenceImage && (
                <div>
                  <dt className="eyebrow">{u.workspace.referenceImage.label}</dt>
                  <dd className="mt-3 text-sm leading-relaxed text-ivory/70">{u.workspace.referenceImage.hint}</dd>
                </div>
              )}
            </dl>
            <div className="lg:col-span-5">
              <h3 className="eyebrow eyebrow-gold">Try a brief</h3>
              <ul className="mt-6 space-y-3">
                {u.workspace.examples.map((ex) => (
                  <li key={ex}>
                    <Link
                      href={`/dashboard/${u.slug}/create?prompt=${encodeURIComponent(ex)}`}
                      className="group flex items-start justify-between gap-4 rounded-[var(--radius-soft)] border border-line p-5 transition-colors hover:border-gold/50"
                    >
                      <span className="editorial-italic text-lg text-ivory/85">“{ex}”</span>
                      <ArrowUpRight aria-hidden className="mt-1 h-4 w-4 shrink-0 text-gold" strokeWidth={1.4} />
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-xs text-mist">
                {u.workspace.output === "plan"
                  ? "Output: a structured product plan saved to your library."
                  : "Output: an AI-generated concept image saved privately to your library."}{" "}
                {u.workspace.cost} credit per generation · failed generations are refunded.
              </p>
            </div>
          </div>
        </div>
      </section>

      {isDigital && (
        <section aria-labelledby="studio-title" className="border-t border-line bg-ink-900 section-y">
          <div className="container-yuga">
            <div className="grid gap-8 md:grid-cols-12 md:items-end">
              <div className="md:col-span-7">
                <SectionLabel index="04" label="YUGA Studio" />
                <h2 id="studio-title" className="mt-8 font-display text-display-md font-light text-ivory">
                  Ready to build it? Our studio team will.
                </h2>
              </div>
              <p className="text-ivory/60 md:col-span-5">
                While automated building is on the roadmap, YUGA&apos;s designers and engineers turn Digital plans into
                launched products today.
              </p>
            </div>
            <ul className="mt-14 grid gap-px overflow-hidden rounded-[var(--radius-soft)] border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
              {services.map((s) => (
                <li key={s.slug} className="flex flex-col bg-ink-900 p-8">
                  <span className="eyebrow tabular-nums">{s.index}</span>
                  <h3 className="mt-5 font-display text-3xl font-light text-ivory">{s.name}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ivory/60">{s.summary}</p>
                  <p className="mt-4 text-xs text-mist">{s.technologies.slice(0, 4).join(" · ")}</p>
                </li>
              ))}
            </ul>
            <div className="mt-10">
              <ButtonLink href="/contact" variant="outline" icon>
                Discuss a project
              </ButtonLink>
            </div>
            <div className="mt-20">
              <h3 className="eyebrow">Studio concept studies</h3>
              <div className="mt-8 grid gap-12 md:grid-cols-3">
                {projects.slice(0, 3).map((p) => (
                  <ProjectCard key={p.slug} project={p} />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <Neighbours u={u} />
      <FinalCta
        title={`Enter the ${u.name}\nUniverse.`}
        text={`${u.motto}. One free account opens every universe.`}
        ctaLabel={`Enter ${u.name} dashboard`}
        ctaHref={`/dashboard/${u.slug}`}
      />
    </>
  );
}
