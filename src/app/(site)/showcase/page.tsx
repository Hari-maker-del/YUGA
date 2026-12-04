import { PageHero } from "@/components/ui/PageHero";
import { ProjectGrid } from "@/components/portfolio/ProjectGrid";
import { Possibilities } from "@/components/home/Possibilities";
import { FinalCta } from "@/components/home/FinalCta";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Showcase",
  description:
    "Creative possibilities across YUGA's five universes — example briefs to start from, and concept studies from YUGA Studio.",
  path: "/showcase",
});

export default function ShowcasePage() {
  return (
    <>
      <PageHero
        label="Showcase"
        title={"Creative\npossibilities."}
        lede={
          <>
            Start from a brief in any universe, or explore concept studies from YUGA Studio. A community gallery of
            creations shared by members is on the roadmap — we will never present example images as real AI output.
          </>
        }
      />
      <Possibilities index="01" />
      <section aria-labelledby="studio-concepts" className="border-t border-line pb-[var(--section-y)] pt-[var(--section-y)]">
        <div className="container-yuga">
          <SectionLabel index="02" label="YUGA Studio · Digital" />
          <h2 id="studio-concepts" className="mt-8 max-w-3xl font-display text-display-md font-light text-ivory">
            Concept studies from our studio.
          </h2>
          <p className="mt-6 max-w-2xl text-ivory/60">
            Projects marked <span className="text-gold">Concept</span> are self-initiated explorations by YUGA&apos;s design
            team — not client engagements and not AI generations.
          </p>
          <div className="mt-14">
            <ProjectGrid />
          </div>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
