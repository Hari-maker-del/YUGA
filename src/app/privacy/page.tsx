import Link from "next/link";
import { LegalPage } from "@/components/ui/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How YUGA collects, uses and protects the information you share with us.",
  path: "/privacy",
});

/**
 * Template policy reflecting how this website actually behaves. Have it
 * reviewed by a qualified professional for your jurisdiction before launch.
 */
export default function PrivacyPage() {
  return (
    <LegalPage label="Legal" title="Privacy Policy" updated="December 2026">
      <section>
        <h2>What we collect</h2>
        <p>
          We only collect the information you choose to send us through our{" "}
          <Link href="/contact" className="text-gold underline-offset-4 hover:underline">
            contact form
          </Link>
          : your name, email address, company name, project details, budget range, preferred contact method and,
          if you provide it, a phone number.
        </p>
      </section>
      <section>
        <h2>How we use it</h2>
        <ul>
          <li>To respond to your enquiry and discuss your project.</li>
          <li>To keep a record of our correspondence with you.</li>
        </ul>
        <p className="mt-4">We do not sell your information or use it for unrelated marketing.</p>
      </section>
      <section>
        <h2>Service providers</h2>
        <p>
          Enquiries may be delivered by an email delivery provider and/or stored in a secure database provider
          used to operate this website. These providers process data on our behalf only.
        </p>
      </section>
      <section>
        <h2>Cookies and storage</h2>
        <p>
          This website does not use advertising or tracking cookies. It stores a single session flag in your
          browser so the introductory animation is shown only once per visit.
        </p>
      </section>
      <section>
        <h2>Your rights</h2>
        <p>
          You may ask us to access, correct or delete the information you have shared. Contact us through the
          contact form and we will respond promptly.
        </p>
      </section>
    </LegalPage>
  );
}
