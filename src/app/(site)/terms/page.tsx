import { LegalPage } from "@/components/ui/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms of Service",
  description: "The terms that govern your use of YUGA, its five universes, credits and AI-generated creations.",
  path: "/terms",
});

/** Template terms — have them reviewed for your jurisdiction before launch. */
export default function TermsPage() {
  return (
    <LegalPage label="Legal" title="Terms of Service" updated="December 2026">
      <section>
        <h2>Your account</h2>
        <p>
          You are responsible for keeping your login details secure and for activity on your account. You must provide
          accurate information and be old enough to form a binding agreement where you live.
        </p>
      </section>
      <section>
        <h2>Acceptable use</h2>
        <p>
          Do not use YUGA to create unlawful, infringing, hateful, sexually explicit or deceptive content, to impersonate
          real people or brands, or to attempt to disrupt, reverse-engineer or overload the service. Requests may be
          declined by our AI providers&apos; safety systems.
        </p>
      </section>
      <section>
        <h2>Your creations</h2>
        <p>
          As between you and YUGA, you own the prompts and reference images you provide and the creations generated for
          you, subject to the rights of others and to the terms of the AI providers that produce them. AI output can be
          similar to output generated for others, and YUGA does not guarantee that a creation is unique or free of
          third-party rights. You are responsible for how you use your creations.
        </p>
      </section>
      <section>
        <h2>Concepts, not professional advice</h2>
        <p>
          Creations are conceptual. Architecture and interior concepts are not construction drawings, engineering
          documents or approved designs. Digital Universe plans are starting points, not quotations or delivered
          software. Consult qualified professionals before building, manufacturing or launching anything.
        </p>
      </section>
      <section>
        <h2>Credits</h2>
        <p>
          Generations consume credits. Credits are reserved when a generation starts and refunded automatically if it
          fails. Welcome credits have no cash value and cannot be transferred. Paid plans and credit purchases are not
          yet available; their terms will be published before launch.
        </p>
      </section>
      <section>
        <h2>Portfolio and concept work</h2>
        <p>
          Projects labelled &ldquo;Concept&rdquo; are self-initiated demonstrations by YUGA&apos;s studio team. They do
          not represent work for, or endorsement by, any real business.
        </p>
      </section>
      <section>
        <h2>Availability and liability</h2>
        <p>
          YUGA is provided &ldquo;as is&rdquo;. Features labelled as roadmap are not yet available. While we work to keep the
          service reliable, we cannot guarantee it will always be uninterrupted or error-free, and AI output may be
          inaccurate or unexpected.
        </p>
      </section>
      <section>
        <h2>Changes</h2>
        <p>We may update these terms as YUGA evolves and will note the date of the latest version above.</p>
      </section>
    </LegalPage>
  );
}
