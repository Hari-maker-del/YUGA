import { Hero } from "@/components/hero/Hero";
import { UniverseNavigator } from "@/components/universe/UniverseNavigator";
import { Ecosystem } from "@/components/home/Ecosystem";
import { Process } from "@/components/home/Process";
import { Possibilities } from "@/components/home/Possibilities";
import { WhyYuga } from "@/components/home/WhyYuga";
import { PricingIntro } from "@/components/home/PricingIntro";
import { FinalCta } from "@/components/home/FinalCta";
import { JsonLd, universesJsonLd } from "@/lib/seo";

export default function HomePage() {
  return (
    <>
      <JsonLd data={universesJsonLd()} />
      <Hero />
      <UniverseNavigator />
      <Ecosystem />
      <Process />
      <Possibilities />
      <WhyYuga />
      <PricingIntro />
      <FinalCta text="Five universes are waiting. Your imagination is the only brief they need." />
    </>
  );
}
