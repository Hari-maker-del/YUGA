import { PlanGrid } from "@/components/pricing/PlanGrid";
import { TextReveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ButtonLink } from "@/components/ui/Button";

export function PricingIntro({ index = "07" }: { index?: string }) {
  return (
    <section aria-labelledby="pricing-intro-title" className="relative bg-void section-y">
      <div className="container-yuga">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <SectionLabel index={index} label="Membership" />
            <TextReveal
              id="pricing-intro-title"
              as="h2"
              text={"Start free.\nGrow when you're ready."}
              className="mt-8 font-display text-display-lg font-light text-ivory"
            />
          </div>
          <div className="max-w-sm">
            <p className="text-[15px] text-ivory/60">
              One wallet works across all five universes. Paid plans are being finalised — every account begins
              with free welcome credits today.
            </p>
            <div className="mt-6">
              <ButtonLink href="/pricing" variant="outline" icon>
                See plans
              </ButtonLink>
            </div>
          </div>
        </div>
        <div className="mt-16">
          <PlanGrid compact />
        </div>
      </div>
    </section>
  );
}
