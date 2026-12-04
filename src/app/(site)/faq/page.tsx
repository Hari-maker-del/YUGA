import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { faqs } from "@/config/content";
import { JsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "FAQ",
  description: "Answers about YUGA's five universes, credits, privacy, reference images and what each universe can create.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
      <PageHero label="Support" title={"Questions,\nanswered."} universe={false} />
      <section aria-label="Frequently asked questions" className="pb-[var(--section-y)]">
        <div className="container-yuga max-w-4xl">
          <div className="divide-y divide-line border-y border-line">
            {faqs.map((f) => (
              <details key={f.q} className="group py-2">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-2xl font-light text-ivory marker:hidden">
                  {f.q}
                  <Plus aria-hidden className="h-5 w-5 shrink-0 text-gold transition-transform duration-500 group-open:rotate-45" strokeWidth={1.2} />
                </summary>
                <p className="max-w-3xl pb-6 text-[15px] leading-relaxed text-ivory/70">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-12 text-sm text-ivory/60">
            Still curious?{" "}
            <Link href="/contact" className="text-ivory underline decoration-gold/50 underline-offset-4">
              Contact us
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
