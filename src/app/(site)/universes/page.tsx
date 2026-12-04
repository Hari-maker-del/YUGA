import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { universes } from "@/config/universes";
import { PageHero } from "@/components/ui/PageHero";
import { UniverseGlyph } from "@/components/universe/UniverseGlyph";
import { UniverseNavigator } from "@/components/universe/UniverseNavigator";
import { Ecosystem } from "@/components/home/Ecosystem";
import { FinalCta } from "@/components/home/FinalCta";
import { Reveal } from "@/components/ui/Reveal";
import { JsonLd, pageMetadata, universesJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "The Five Universes",
  description:
    "Fashion, Architecture, Accessories, Interior and Digital — five specialised AI creative universes in one connected YUGA platform.",
  path: "/universes",
});

export default function UniversesPage() {
  return (
    <>
      <JsonLd data={universesJsonLd()} />
      <PageHero
        label="Explore"
        title={"Five universes.\nOne ecosystem."}
        lede="Each universe is a complete creative environment with its own intelligence, tools and workflow. Together they form one connected place to imagine anything."
      />

      <section aria-label="Universe index" className="pb-[var(--section-y)]">
        <div className="container-yuga">
          <ol className="divide-y divide-line border-y border-line">
            {universes.map((u) => (
              <Reveal as="li" key={u.slug}>
                <Link
                  href={`/universes/${u.slug}`}
                  className="group grid items-center gap-6 py-10 md:grid-cols-12"
                >
                  <span className="eyebrow eyebrow-gold tabular-nums md:col-span-1">{u.index}</span>
                  <UniverseGlyph slug={u.slug} className="h-14 w-14 md:col-span-1" />
                  <div className="md:col-span-4">
                    <h2 className="font-display text-display-md font-light text-ivory transition-colors duration-500 group-hover:text-gold">
                      {u.name}
                    </h2>
                    <p className="editorial-italic mt-1 text-lg text-ivory/60">{u.motto}.</p>
                  </div>
                  <p className="text-[15px] leading-relaxed text-ivory/65 md:col-span-5">{u.summary}</p>
                  <ArrowUpRight
                    aria-hidden
                    className="h-8 w-8 text-gold transition-transform duration-700 group-hover:-translate-y-1 group-hover:translate-x-1 md:col-span-1 md:justify-self-end"
                    strokeWidth={1}
                  />
                </Link>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <UniverseNavigator index="02" heading={"Navigate\nthe system."} />
      <Ecosystem />
      <FinalCta title={"Choose your\nfirst universe."} text="One free account opens all five." />
    </>
  );
}
