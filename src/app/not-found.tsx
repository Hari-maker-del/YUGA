import { SceneMount } from "@/components/universe/SceneMount";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="relative flex min-h-svh items-center overflow-hidden">
      <SceneMount variant="ambient" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-void via-void/70 to-transparent" />
      <div className="container-yuga relative">
        <p className="eyebrow eyebrow-gold">404 — Uncharted space</p>
        <h1 className="mt-8 max-w-3xl font-display text-display-lg font-light text-ivory">
          This page drifted out of orbit.
        </h1>
        <p className="mt-6 max-w-md text-ivory/65">The page you were looking for does not exist or has moved.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/" size="lg" icon>
            Return Home
          </ButtonLink>
          <ButtonLink href="/contact" size="lg" variant="outline">
            Contact Us
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
