import { LegalPage } from "@/components/ui/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms & Conditions",
  description: "The terms that govern your use of the YUGA website.",
  path: "/terms",
});

/** Template terms — have them reviewed for your jurisdiction before launch. */
export default function TermsPage() {
  return (
    <LegalPage label="Legal" title="Terms & Conditions" updated="December 2026">
      <section>
        <h2>Use of this website</h2>
        <p>
          This website presents information about YUGA and its services. You may browse it for personal and
          business purposes. You must not misuse it, attempt to disrupt it, or submit unlawful or harmful content.
        </p>
      </section>
      <section>
        <h2>Portfolio and concept work</h2>
        <p>
          Projects labelled &ldquo;Concept&rdquo; are self-initiated demonstrations created by YUGA. They do not
          represent work for, or endorsement by, any real business, and no commercial results are implied.
        </p>
      </section>
      <section>
        <h2>Intellectual property</h2>
        <p>
          The design, code, text and visual assets on this website belong to YUGA unless stated otherwise and may
          not be reproduced without permission.
        </p>
      </section>
      <section>
        <h2>Enquiries</h2>
        <p>
          Submitting an enquiry does not create a contract. Any project engagement will be governed by a separate
          written agreement.
        </p>
      </section>
      <section>
        <h2>Liability</h2>
        <p>
          The website is provided &ldquo;as is&rdquo;. While we take care to keep it accurate and available, we
          cannot guarantee it will always be error-free or uninterrupted.
        </p>
      </section>
    </LegalPage>
  );
}
