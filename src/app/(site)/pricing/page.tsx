import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { PlanGrid } from "@/components/pricing/PlanGrid";
import { FinalCta } from "@/components/home/FinalCta";
import { faqs } from "@/config/content";
import { WELCOME_CREDITS } from "@/config/plans";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Pricing",
  description: "Start free with welcome credits across all five YUGA universes. Paid plans are coming soon.",
  path: "/pricing",
});

export default function PricingPage() {
  const creditFaqs = faqs.filter((f) => /credit|plan/i.test(f.q));
  return (
    <>
      <PageHero
        label="Pricing"
        title={"Your imagination.\nYour membership."}
        lede={`Every account starts free with ${WELCOME_CREDITS} welcome credits that work in all five universes. Paid plans are being finalised and are not yet available to buy.`}
      />
      <section aria-label="Plans" className="pb-[var(--section-y)]">
        <div className="container-yuga">
          <PlanGrid />
          <div className="mt-16 grid gap-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <h2 className="font-display text-3xl font-light text-ivory">How credits work</h2>
            </div>
            <dl className="grid gap-8 sm:grid-cols-2 md:col-span-8">
              {creditFaqs.map((f) => (
                <div key={f.q}>
                  <dt className="text-ivory">{f.q}</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-ivory/65">{f.a}</dd>
                </div>
              ))}
            </dl>
          </div>
          <p className="mt-12 text-sm text-mist">
            Questions about plans for your team?{" "}
            <Link href="/contact" className="text-ivory underline decoration-gold/50 underline-offset-4">
              Talk to us
            </Link>
            .
          </p>
        </div>
      </section>
      <FinalCta title={"Start free.\nCreate today."} text="No card required." ctaLabel="Create your account" />
    </>
  );
}
