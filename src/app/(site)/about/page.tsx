import { principles } from "@/config/content";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal, TextReveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Emblem } from "@/components/ui/Emblem";
import { FinalCta } from "@/components/home/FinalCta";
import { team } from "@/config/team";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About",
  description:
    "We are YUGA — an AI-powered creative ecosystem on a mission to democratise creativity across fashion, architecture, accessories, interiors and digital products.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <PageHero label="About" title={"We Are YUGA.\nA Universe of Possibilities."} />

      {/* Philosophy — one statement, given the whole stage */}
      <section aria-labelledby="philosophy" className="section-y">
        <div className="container-yuga">
          <SectionLabel index="01" label="Philosophy" />
          <h2 id="philosophy" className="sr-only">
            Philosophy
          </h2>
          <TextReveal
            as="p"
            text={"Great creations are not just made.\nThey are imagined, designed,\nand brought to life."}
            className="mt-12 max-w-6xl font-display text-display-lg font-light text-ivory"
          />
          <Reveal className="mt-16 grid gap-10 md:grid-cols-12">
            <p className="text-lede text-ivory/70 md:col-span-5 md:col-start-8">
              <span className="text-gold">Yuga</span> means an age — an era defined by what it makes possible. We
              chose the name because creativity is entering a new one: an age in which anyone, with or without
              professional training, can turn imagination into fashion, architecture, objects, interiors and
              digital products.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Mission & Vision — two columns, ruled */}
      <section className="border-y border-line bg-ink-900">
        <div className="container-yuga grid md:grid-cols-2">
          <Reveal className="border-line py-20 md:border-r md:pr-16">
            <span className="eyebrow eyebrow-gold">Mission</span>
            <p className="mt-8 font-display text-4xl font-light leading-tight text-ivory">
              To democratise creativity — giving everyone the tools to turn imagination into exceptional design.
            </p>
          </Reveal>
          <Reveal delay={0.1} className="border-t border-line py-20 md:border-t-0 md:pl-16">
            <span className="eyebrow eyebrow-gold">Vision</span>
            <p className="mt-8 font-display text-4xl font-light leading-tight text-ivory">
              One connected universe where every idea can travel from concept to reality.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Creative principles */}
      <section aria-labelledby="principles" className="section-y">
        <div className="container-yuga">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <SectionLabel index="02" label="Creative principles" />
              <h2 id="principles" className="mt-8 font-display text-display-md font-light text-ivory">
                Four laws of our universe.
              </h2>
            </div>
            <ol className="grid gap-px overflow-hidden rounded-[var(--radius-soft)] border border-line bg-line sm:grid-cols-2 md:col-span-8">
              {principles.map((p, i) => (
                <Reveal as="li" key={p.title} delay={i * 0.06} className="bg-void p-10">
                  <span className="eyebrow eyebrow-gold tabular-nums">0{i + 1}</span>
                  <h3 className="mt-6 font-display text-4xl font-light text-ivory">{p.title}</h3>
                  <p className="mt-4 text-[15px] leading-relaxed text-ivory/65">{p.body}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Technology philosophy — ivory editorial break */}
      <section aria-labelledby="technology" className="bg-ivory text-void section-y">
        <div className="container-yuga grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <span className="font-sans text-[11px] uppercase tracking-[0.32em] text-[#7a6136]">03 — Technology</span>
            <h2 id="technology" className="mt-8 font-display text-display-md font-light">
              Technology in service of feeling.
            </h2>
          </div>
          <div className="space-y-6 text-lede text-void/70 md:col-span-6 md:col-start-7">
            <p>
              Artificial intelligence sits at the heart of YUGA, behind a provider-independent architecture, so each
              universe can use the best models for its craft. Credits, storage and permissions are enforced on our
              servers — never trusted to the browser.
            </p>
            <p>
              Every ambitious visual idea is held to a performance budget. If it cannot run smoothly on the phone in
              your customer&apos;s hand, it is redesigned until it can. Accessibility is a requirement, never a
              phase.
            </p>
          </div>
        </div>
      </section>

      {/* Team — populated from src/config/team.ts */}
      <section aria-labelledby="team" className="section-y">
        <div className="container-yuga">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <SectionLabel index="04" label="The team" />
              <h2 id="team" className="mt-8 font-display text-display-md font-light text-ivory">
                The people behind the universe.
              </h2>
            </div>
          </div>
          {team.length > 0 ? (
            <ul className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
              {team.map((m) => (
                <li key={m.name}>
                  <div className="flex aspect-[4/5] items-center justify-center rounded-[var(--radius-soft)] border border-line bg-ink-800">
                    <span className="font-display text-6xl text-ivory/20">
                      {m.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </span>
                  </div>
                  <p className="mt-5 font-display text-2xl text-ivory">{m.name}</p>
                  <p className="eyebrow mt-2">{m.role}</p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-16 flex flex-col items-start gap-6 rounded-[var(--radius-soft)] border border-dashed border-line-strong p-10 md:flex-row md:items-center">
              <Emblem className="h-12 w-auto shrink-0" />
              <p className="max-w-2xl text-ivory/65">
                Our team introductions are on their way. In the meantime, the best way to meet us is to tell us
                about your project — every enquiry is answered by the people who will design and build it.
              </p>
            </div>
          )}
        </div>
      </section>

      <FinalCta />
    </>
  );
}
