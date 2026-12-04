import Link from "next/link";
import { LegalPage } from "@/components/ui/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How YUGA collects, uses, stores and protects your account, creations and enquiries.",
  path: "/privacy",
});

/**
 * Template policy describing how this platform actually behaves. Have it
 * reviewed by a qualified professional for your jurisdiction before launch.
 */
export default function PrivacyPage() {
  return (
    <LegalPage label="Legal" title="Privacy Policy" updated="December 2026">
      <section>
        <h2>What we collect</h2>
        <ul>
          <li>
            <strong className="text-ivory">Account details</strong> — your email address, display name and an encrypted
            password managed by our authentication provider.
          </li>
          <li>
            <strong className="text-ivory">Your creative work</strong> — the prompts and settings you submit, reference
            images you upload, and the creations and plans generated for you.
          </li>
          <li>
            <strong className="text-ivory">Usage records</strong> — generation jobs, their status and the credit
            transactions on your account, so we can bill fairly and refund failures.
          </li>
          <li>
            <strong className="text-ivory">Enquiries</strong> — details you send through our{" "}
            <Link href="/contact" className="text-gold underline-offset-4 hover:underline">
              contact form
            </Link>
            .
          </li>
        </ul>
      </section>
      <section>
        <h2>How we use it</h2>
        <ul>
          <li>To provide your account, workspaces, library and credit wallet.</li>
          <li>To generate creations you request, by sending your prompt (and any reference image) to an AI provider.</li>
          <li>To respond to enquiries and support requests.</li>
          <li>To keep the service secure and prevent abuse.</li>
        </ul>
        <p className="mt-4">We do not sell your information or use your creations for advertising.</p>
      </section>
      <section>
        <h2>Privacy of your creations</h2>
        <p>
          Uploads and creations are stored in private storage. They are visible only to your account and are shown
          through short-lived signed links. Database access rules prevent other users from reading your data.
        </p>
      </section>
      <section>
        <h2>Service providers</h2>
        <p>
          We use carefully chosen providers to operate YUGA: a hosting provider, a database, authentication and
          storage provider, AI model providers that process prompts and images to produce your creations, and an email
          delivery provider. They process data on our behalf. AI providers may apply their own safety and data-handling
          policies to the requests we send.
        </p>
      </section>
      <section>
        <h2>Cookies and storage</h2>
        <p>
          We use essential cookies to keep you signed in securely. We do not use advertising or tracking cookies. A
          session flag in your browser ensures the introductory animation plays only once per visit.
        </p>
      </section>
      <section>
        <h2>Your rights</h2>
        <p>
          You can view and delete your creations and projects at any time from your library, and update your profile
          in your account settings. To request a copy of your data or deletion of your account, contact us through the
          contact form.
        </p>
      </section>
    </LegalPage>
  );
}
