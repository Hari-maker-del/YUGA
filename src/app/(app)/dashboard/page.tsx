import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { CSSProperties } from "react";
import { ArrowUpRight, Bell, Coins, UserRound } from "lucide-react";
import { universes } from "@/config/universes";
import { galleryFor } from "@/config/gallery";
import { plans } from "@/config/plans";
import { getCurrentUser } from "@/lib/supabase/server";
import { getAccountSummary, listCreations, listNotifications } from "@/lib/data";
import { CreationTile } from "@/components/app/CreationTile";
import { ConfigNotice } from "@/components/app/ConfigNotice";
import { GalleryArt } from "@/components/gallery/GalleryArt";
import { UniverseGlyph } from "@/components/universe/UniverseGlyph";

export const metadata: Metadata = { title: "YUGA" };

/**
 * YUGA main platform: choose one of the five universes, each of which opens
 * its own complete dashboard. Account, credits and plan are shared.
 */
export default async function PlatformHome() {
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) redirect("/login?next=/dashboard");

  const [summary, recent, notifications] = await Promise.all([
    getAccountSummary(supabase, user.id),
    listCreations(supabase, { limit: 8 }),
    listNotifications(supabase, 5),
  ]);
  const name = summary.displayName || (user.user_metadata?.name as string | undefined) || "Creator";
  const plan = plans.find((p) => p.code === summary.plan) ?? plans[0];
  const unread = notifications.filter((n) => !n.read_at).length;

  return (
    <div className="mx-auto max-w-[1500px] space-y-12">
      <header className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="eyebrow eyebrow-gold">YUGA · The Universe of Design</p>
          <h1 className="mt-4 font-display text-5xl font-light text-ivory md:text-6xl">Choose your universe, {name.split(" ")[0]}.</h1>
          <p className="mt-3 max-w-xl text-ivory/60">
            Each universe opens its own complete dashboard — gallery, editor, creations and projects — on one shared account.
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-[var(--radius-soft)] border border-line bg-line text-sm">
          <Link href="/account#credits" className="bg-ink-900 px-5 py-4 hover:bg-ink-800">
            <dt className="eyebrow flex items-center gap-1.5">
              <Coins aria-hidden className="h-3.5 w-3.5 text-gold" strokeWidth={1.5} /> Credits
            </dt>
            <dd className="mt-2 font-display text-3xl tabular-nums text-ivory">{summary.balance ?? "—"}</dd>
          </Link>
          <Link href="/account#plan" className="bg-ink-900 px-5 py-4 hover:bg-ink-800">
            <dt className="eyebrow">Plan</dt>
            <dd className="mt-2 font-display text-3xl text-ivory">{plan.name}</dd>
          </Link>
          <Link href="/account#notifications" className="bg-ink-900 px-5 py-4 hover:bg-ink-800">
            <dt className="eyebrow flex items-center gap-1.5">
              <Bell aria-hidden className="h-3.5 w-3.5" strokeWidth={1.5} /> Alerts
            </dt>
            <dd className="mt-2 font-display text-3xl tabular-nums text-ivory">{unread}</dd>
          </Link>
        </dl>
      </header>

      <ConfigNotice />

      {/* Five-universe selection */}
      <section aria-labelledby="choose">
        <h2 id="choose" className="sr-only">
          The five universes
        </h2>
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {universes.map((u, i) => {
            const hero = galleryFor(u.slug).find((d) => d.featured) ?? galleryFor(u.slug)[0];
            return (
              <li key={u.slug} className={i === 0 ? "md:col-span-2 xl:col-span-1" : undefined}>
                <Link
                  href={`/dashboard/${u.slug}`}
                  style={{ "--u-accent": u.identity.accent } as CSSProperties}
                  className="group relative flex h-full min-h-[340px] flex-col overflow-hidden rounded-[var(--radius-soft)] border border-line bg-ink-900 transition-colors hover:border-[var(--u-accent)] xl:min-h-[460px]"
                >
                  <div className="absolute inset-0 opacity-55 transition-[opacity,transform] duration-700 group-hover:scale-[1.04] group-hover:opacity-80">
                    {hero && <GalleryArt universe={u.slug} category={hero.category} palette={hero.palette} title={`${u.name} universe`} />}
                  </div>
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-void via-void/70 to-void/10" />
                  <div className="relative flex items-center justify-between p-6">
                    <UniverseGlyph slug={u.slug} className="h-10 w-10 text-[var(--u-accent)]" />
                    <span className="eyebrow tabular-nums">{u.index}</span>
                  </div>
                  <div className="relative mt-auto p-6">
                    <p className="eyebrow text-[var(--u-accent)]">{u.essence.join(" · ")}</p>
                    <p className="mt-3 font-display text-4xl font-light text-ivory">{u.name}</p>
                    <p className="editorial-italic mt-1 text-ivory/70">{u.motto}.</p>
                    <span className="mt-6 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-ivory">
                      Enter dashboard
                      <ArrowUpRight aria-hidden className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="grid gap-12 xl:grid-cols-12">
        <section aria-labelledby="recent" className="xl:col-span-9">
          <div className="flex items-baseline justify-between">
            <h2 id="recent" className="eyebrow">
              Recent work across universes
            </h2>
            <Link href="/library" className="text-xs text-ivory/60 hover:text-gold">
              Shared library →
            </Link>
          </div>
          {recent.length ? (
            <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
              {recent.map((c) => (
                <li key={c.id}>
                  <CreationTile c={c} href={`/dashboard/${c.universe}/creations/${c.id}`} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 rounded-[var(--radius-soft)] border border-dashed border-line-strong p-10 text-center text-sm text-ivory/60">
              Your creations from every universe will gather here.
            </p>
          )}
        </section>
        <aside className="space-y-4 xl:col-span-3">
          <h2 className="eyebrow">Account</h2>
          <Link href="/account" className="flex items-center gap-3 rounded-[var(--radius-soft)] border border-line p-4 text-sm text-ivory/80 hover:border-gold/50">
            <UserRound aria-hidden className="h-4 w-4 text-gold" strokeWidth={1.5} />
            <span className="min-w-0">
              <span className="block truncate text-ivory">{name}</span>
              <span className="block truncate text-xs text-mist">{user.email}</span>
            </span>
          </Link>
          <Link href="/pricing" className="block rounded-[var(--radius-soft)] border border-line p-4 text-sm text-ivory/70 hover:border-gold/50">
            One wallet and one plan work in all five universes. View plans →
          </Link>
        </aside>
      </div>
    </div>
  );
}
