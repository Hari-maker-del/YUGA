import { siteConfig } from "@/config/site";
import { ContactForm } from "@/components/contact/ContactForm";
import { SceneMount } from "@/components/universe/SceneMount";
import { TextReveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Start a project with YUGA. Tell us about your idea and we will respond personally.",
  path: "/contact",
});

const steps = [
  { title: "We read every word", body: "Your enquiry goes straight to the people who would design and build it." },
  { title: "A considered reply", body: "We respond with thoughtful questions — not a generic sales template." },
  { title: "A first conversation", body: "A short call to understand your goals, timeline and ambitions." },
];

export default function ContactPage() {
  return (
    <section className="relative overflow-hidden pt-[calc(var(--nav-h)+4rem)]">
      <div className="absolute inset-x-0 top-0 h-[70svh] opacity-60">
        <SceneMount variant="ambient" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-transparent via-void/60 to-void" />
      </div>

      <div className="container-yuga relative grid gap-20 pb-[var(--section-y)] lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionLabel label="Contact" />
          <TextReveal
            as="h1"
            immediate
            delay={0.2}
            text={"Let's Create Something\nExtraordinary."}
            className="mt-10 font-display text-display-lg font-light text-ivory"
          />
          <p className="mt-8 max-w-md text-lede text-ivory/70">
            Share a few details about your project. The more we know, the more useful our first conversation
            will be.
          </p>

          <ol className="mt-14 space-y-8 border-t border-line pt-10">
            {steps.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[2rem_1fr] gap-4">
                <span className="eyebrow eyebrow-gold pt-1 tabular-nums">0{i + 1}</span>
                <div>
                  <p className="font-display text-2xl text-ivory">{s.title}</p>
                  <p className="mt-1 text-sm text-mist">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>

          {siteConfig.contactEmail && (
            <p className="mt-12 text-sm text-mist">
              Prefer email?{" "}
              <a href={`mailto:${siteConfig.contactEmail}`} className="text-ivory underline decoration-gold/50 underline-offset-4 hover:text-gold">
                {siteConfig.contactEmail}
              </a>
            </p>
          )}
        </div>

        <div className="relative lg:col-span-6 lg:col-start-7">
          <div className="rounded-[var(--radius-soft)] border border-line bg-ink-900/80 p-7 backdrop-blur-sm sm:p-12">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
