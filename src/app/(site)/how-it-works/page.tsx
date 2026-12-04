import { PageHero } from "@/components/ui/PageHero";
import { Process } from "@/components/home/Process";
import { Ecosystem } from "@/components/home/Ecosystem";
import { FinalCta } from "@/components/home/FinalCta";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/ui/Reveal";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "How It Works",
  description: "Choose a universe, describe your idea, create with AI, refine it and connect it across YUGA's five universes.",
  path: "/how-it-works",
});

const commitments = [
  { title: "Server-side credits", body: "Your balance lives on our servers. Credits are reserved when a generation starts and refunded automatically — exactly once — if it fails." },
  { title: "Private by default", body: "Uploads and creations are stored in private storage and shown to you through short-lived, signed links." },
  { title: "Never simulated", body: "If an AI provider isn't available, YUGA tells you plainly instead of showing placeholder results." },
  { title: "Clear roadmap", body: "Capabilities that are planned — like Digital code generation — are labelled as roadmap, never presented as live." },
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHero
        label="How it works"
        title={"Imagine. Create.\nExplore."}
        lede="Every YUGA universe follows the same simple loop — and speaks the language of its own discipline."
      />
      <Process index="01" />
      <Ecosystem />
      <section aria-labelledby="commitments-title" className="section-y">
        <div className="container-yuga">
          <SectionLabel index="04" label="Our commitments" />
          <h2 id="commitments-title" className="mt-8 max-w-3xl font-display text-display-md font-light text-ivory">
            Built to be trusted with your imagination.
          </h2>
          <ul className="mt-14 grid gap-px overflow-hidden rounded-[var(--radius-soft)] border border-line bg-line md:grid-cols-2">
            {commitments.map((c, i) => (
              <Reveal as="li" key={c.title} delay={i * 0.06} className="bg-void p-10">
                <span className="eyebrow eyebrow-gold tabular-nums">0{i + 1}</span>
                <h3 className="mt-5 font-display text-3xl font-light text-ivory">{c.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ivory/65">{c.body}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
