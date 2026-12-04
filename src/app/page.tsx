import { Hero } from "@/components/hero/Hero";
import { ServiceUniverse } from "@/components/services/ServiceUniverse";
import { FeaturedProjects } from "@/components/portfolio/FeaturedProjects";
import { Process } from "@/components/home/Process";
import { WhyYuga } from "@/components/home/WhyYuga";
import { FinalCta } from "@/components/home/FinalCta";
import { JsonLd, servicesJsonLd } from "@/lib/seo";

export default function HomePage() {
  return (
    <>
      <JsonLd data={servicesJsonLd()} />
      <Hero />
      <ServiceUniverse />
      <FeaturedProjects />
      <Process />
      <WhyYuga />
      <FinalCta />
    </>
  );
}
