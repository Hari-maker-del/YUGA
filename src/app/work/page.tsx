import { PageHero } from "@/components/ui/PageHero";
import { ProjectGrid } from "@/components/portfolio/ProjectGrid";
import { FinalCta } from "@/components/home/FinalCta";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Our Work",
  description:
    "Selected creations by YUGA — concept explorations in furniture, retail, fashion, fitness, dashboards and premium brand launches.",
  path: "/work",
});

export default function WorkPage() {
  return (
    <>
      <PageHero
        label="Our Work"
        title={"Selected\nCreations."}
        lede={
          <>
            A growing body of work across the industries we love. Projects marked{" "}
            <span className="text-gold">Concept</span> are self-initiated explorations that show how we think —
            they are not presented as client engagements.
          </>
        }
      />
      <section aria-label="Projects" className="pb-[var(--section-y)]">
        <div className="container-yuga">
          <ProjectGrid />
        </div>
      </section>
      <FinalCta />
    </>
  );
}
