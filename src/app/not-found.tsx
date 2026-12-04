import Link from "next/link";
import { SceneMount } from "@/components/universe/SceneMount";
import { ButtonLink } from "@/components/ui/Button";
import { Emblem } from "@/components/ui/Emblem";

export default function NotFound() {
  return (
    <main id="main" className="relative flex min-h-svh items-center overflow-hidden">
      <SceneMount variant="ambient" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-void via-void/70 to-transparent" />
      <Link href="/" className="absolute left-[var(--gutter)] top-6 z-10" aria-label="YUGA — home">
        <Emblem className="h-8 w-auto" />
      </Link>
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
          <ButtonLink href="/universes" size="lg" variant="outline">
            Explore the Universes
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
