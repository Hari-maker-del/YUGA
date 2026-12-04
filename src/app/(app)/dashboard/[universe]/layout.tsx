import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { getUniverse, universes } from "@/config/universes";
import { UniverseGlyph } from "@/components/universe/UniverseGlyph";
import { UniverseNav } from "@/components/universe-dashboard/UniverseNav";

export function generateStaticParams() {
  return universes.map((u) => ({ universe: u.slug }));
}
export const dynamicParams = false;

/**
 * A complete, dedicated dashboard per universe. Every section below shares
 * this shell, which carries the universe's identity (accent, glyph, motto).
 */
export default async function UniverseDashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ universe: string }>;
}) {
  const u = getUniverse((await params).universe);
  if (!u) notFound();

  return (
    <div className="mx-auto max-w-[1500px]" style={{ "--u-accent": u.identity.accent } as CSSProperties}>
      <header className="relative overflow-hidden rounded-[var(--radius-soft)] border border-line bg-ink-900">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_85%_20%,color-mix(in_srgb,var(--u-accent)_22%,transparent),transparent_60%)]"
        />
        <div className="relative flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between md:p-8">
          <div className="flex items-center gap-5">
            <UniverseGlyph slug={u.slug} className="h-14 w-14 text-[var(--u-accent)]" />
            <div>
              <p className="eyebrow text-[var(--u-accent)]">
                Universe {u.index} · {u.essence.join(" · ")}
              </p>
              <h1 className="mt-1 font-display text-4xl font-light text-ivory md:text-5xl">{u.name} Dashboard</h1>
              <p className="editorial-italic text-ivory/60">{u.motto}.</p>
            </div>
          </div>
          <nav aria-label="Switch universe" className="flex flex-wrap gap-2">
            {universes.map((x) => (
              <Link
                key={x.slug}
                href={`/dashboard/${x.slug}`}
                aria-current={x.slug === u.slug ? "true" : undefined}
                title={`${x.name} dashboard`}
                className={
                  x.slug === u.slug
                    ? "flex items-center gap-2 rounded-full border border-[var(--u-accent)] px-3 py-1.5 text-xs text-ivory"
                    : "flex items-center gap-2 rounded-full border border-line-strong px-3 py-1.5 text-xs text-ivory/60 hover:text-ivory"
                }
              >
                <UniverseGlyph slug={x.slug} className="h-4 w-4" />
                <span className="hidden md:inline">{x.name}</span>
              </Link>
            ))}
          </nav>
        </div>
      </header>

      {/* minmax(0,1fr): the scrollable section tabs must never widen the page */}
      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[210px_minmax(0,1fr)]">
        <UniverseNav universe={u.slug} name={u.name} />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
