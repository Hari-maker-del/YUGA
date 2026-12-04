import Link from "next/link";
import { services } from "@/config/services";
import { PageHero } from "@/components/ui/PageHero";
import { ServiceSection } from "@/components/services/ServiceSection";
import { FinalCta } from "@/components/home/FinalCta";
import { JsonLd, pageMetadata, servicesJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Services",
  description:
    "Website development, e-commerce, custom web applications, UI/UX design, brand identity and interactive 3D experiences — crafted by YUGA.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <JsonLd data={servicesJsonLd()} />
      <PageHero
        label="Services"
        title={"Creative Thinking.\nDigital Excellence."}
        lede="Six disciplines, one standard. Whether you need a single landing page or a complete digital ecosystem, every engagement receives the same care."
      >
        <nav aria-label="Services on this page" className="mt-14">
          <ol className="flex flex-wrap gap-x-8 gap-y-3">
            {services.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`#${s.slug}`}
                  className="group flex items-baseline gap-2 text-sm text-ivory/70 transition-colors hover:text-gold"
                >
                  <span className="eyebrow eyebrow-gold text-[10px]">{s.index}</span>
                  {s.name}
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      </PageHero>
      {services.map((s, i) => (
        <ServiceSection key={s.slug} service={s} flip={i % 2 === 1} />
      ))}
      <FinalCta title={"Have a Project\nin Orbit?"} text="Tell us where you want to go. We'll chart the way there." />
    </>
  );
}
