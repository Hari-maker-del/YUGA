import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { universes } from "@/config/universes";
import { UniverseGlyph } from "@/components/universe/UniverseGlyph";
import { ConfigNotice } from "@/components/app/ConfigNotice";

export const metadata: Metadata = { title: "Studio" };

export default function StudioIndex() {
  return (
    <div className="mx-auto max-w-[1280px]">
      <p className="eyebrow eyebrow-gold">Studio</p>
      <h1 className="mt-4 font-display text-5xl font-light text-ivory md:text-6xl">Choose a universe.</h1>
      <p className="mt-3 max-w-xl text-ivory/60">Each workspace speaks the language of its discipline.</p>
      <div className="mt-8">
        <ConfigNotice />
      </div>
      <ul className="mt-10 grid gap-px overflow-hidden rounded-[var(--radius-soft)] border border-line bg-line md:grid-cols-2 xl:grid-cols-3">
        {universes.map((u) => (
          <li key={u.slug} className="bg-ink-900">
            <Link href={`/studio/${u.slug}`} className="group flex h-full flex-col p-8 transition-colors hover:bg-ink-800">
              <div className="flex items-start justify-between">
                <UniverseGlyph slug={u.slug} className="h-14 w-14" />
                <span className="eyebrow tabular-nums">{u.index}</span>
              </div>
              <h2 className="mt-10 font-display text-4xl font-light text-ivory group-hover:text-gold">{u.name}</h2>
              <p className="editorial-italic mt-1 text-ivory/60">{u.motto}.</p>
              <p className="mt-5 text-sm leading-relaxed text-ivory/60">{u.summary}</p>
              <span className="mt-auto inline-flex items-center gap-2 pt-8 text-[11px] uppercase tracking-[0.22em] text-ivory">
                Open workspace <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
