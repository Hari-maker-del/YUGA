import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, Bell, CheckCircle2, CircleAlert, Coins, FolderOpen, Loader2 } from "lucide-react";
import { universes, getUniverse } from "@/config/universes";
import { getCurrentUser } from "@/lib/supabase/server";
import { getAccountSummary, listCreations, listJobs, listNotifications, listProjects } from "@/lib/data";
import { formatDate, formatDateTime } from "@/lib/format";
import { plans } from "@/config/plans";
import { CreationTile } from "@/components/app/CreationTile";
import { ConfigNotice } from "@/components/app/ConfigNotice";
import { UniverseGlyph } from "@/components/universe/UniverseGlyph";

export const metadata: Metadata = { title: "Dashboard" };


export default async function DashboardPage() {
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) redirect("/login?next=/dashboard");

  const [summary, recent, projects, jobs, notifications, favorites] = await Promise.all([
    getAccountSummary(supabase, user.id),
    listCreations(supabase, { limit: 8 }),
    listProjects(supabase),
    listJobs(supabase, 8),
    listNotifications(supabase, 5),
    listCreations(supabase, { favorites: true, limit: 4 }),
  ]);
  const name = summary.displayName || (user.user_metadata?.name as string | undefined) || "Creator";
  const plan = plans.find((p) => p.code === summary.plan) ?? plans[0];
  const unread = notifications.filter((n) => !n.read_at).length;

  return (
    <div className="mx-auto max-w-[1280px] space-y-14">
      <header className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow eyebrow-gold">Your creative universe</p>
          <h1 className="mt-4 font-display text-5xl font-light text-ivory md:text-6xl">
            Welcome, {name.split(" ")[0]}.
          </h1>
          <p className="mt-3 text-ivory/60">Where will you create today?</p>
        </div>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-soft)] border border-line bg-line text-sm">
          <div className="bg-ink-900 px-6 py-4">
            <dt className="eyebrow flex items-center gap-2">
              <Coins aria-hidden className="h-3.5 w-3.5 text-gold" strokeWidth={1.5} /> Credits
            </dt>
            <dd className="mt-2 font-display text-3xl tabular-nums text-ivory">{summary.balance ?? "—"}</dd>
          </div>
          <div className="bg-ink-900 px-6 py-4">
            <dt className="eyebrow">Plan</dt>
            <dd className="mt-2 font-display text-3xl text-ivory">{plan.name}</dd>
          </div>
        </dl>
      </header>

      <ConfigNotice />

      {/* Universe navigation */}
      <section aria-labelledby="dash-universes">
        <h2 id="dash-universes" className="eyebrow">
          Enter a universe
        </h2>
        <ul className="mt-5 grid gap-px overflow-hidden rounded-[var(--radius-soft)] border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
          {universes.map((u) => (
            <li key={u.slug} className="bg-ink-900">
              <Link href={`/studio/${u.slug}`} className="group flex h-full flex-col p-6 transition-colors hover:bg-ink-800">
                <div className="flex items-center justify-between">
                  <UniverseGlyph slug={u.slug} className="h-10 w-10 transition-transform duration-700 group-hover:rotate-12" />
                  <ArrowUpRight aria-hidden className="h-4 w-4 text-mist transition-colors group-hover:text-gold" strokeWidth={1.5} />
                </div>
                <p className="mt-8 font-display text-2xl text-ivory">{u.name}</p>
                <p className="mt-1 text-xs text-mist">{u.motto}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-14 xl:grid-cols-12">
        {/* Recent creations */}
        <section aria-labelledby="dash-recent" className="xl:col-span-8">
          <div className="flex items-baseline justify-between">
            <h2 id="dash-recent" className="eyebrow">
              Recent creations
            </h2>
            <Link href="/library" className="text-xs text-ivory/60 hover:text-gold">
              Open library →
            </Link>
          </div>
          {recent.length ? (
            <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
              {recent.map((c) => (
                <li key={c.id}>
                  <CreationTile c={c} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5 rounded-[var(--radius-soft)] border border-dashed border-line-strong p-10 text-center">
              <p className="font-display text-3xl font-light text-ivory">Your library is waiting.</p>
              <p className="mt-3 text-sm text-ivory/60">Choose a universe above to create your first concept.</p>
            </div>
          )}

          {favorites.length > 0 && (
            <>
              <h2 className="eyebrow mt-12">Saved favourites</h2>
              <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
                {favorites.map((c) => (
                  <li key={c.id}>
                    <CreationTile c={c} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <div className="space-y-12 xl:col-span-4">
          {/* Projects */}
          <section aria-labelledby="dash-projects">
            <div className="flex items-baseline justify-between">
              <h2 id="dash-projects" className="eyebrow">
                Active projects
              </h2>
              <Link href="/library" className="text-xs text-ivory/60 hover:text-gold">
                Manage →
              </Link>
            </div>
            {projects.length ? (
              <ul className="mt-5 divide-y divide-line border-y border-line">
                {projects.slice(0, 5).map((p) => (
                  <li key={p.id}>
                    <Link href={`/library?project=${p.id}`} className="flex items-center gap-3 py-3 text-sm text-ivory/80 hover:text-ivory">
                      <FolderOpen aria-hidden className="h-4 w-4 text-gold" strokeWidth={1.5} />
                      <span className="flex-1 truncate">{p.name}</span>
                      <span className="text-xs text-mist">{formatDate(p.updated_at)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-sm text-ivory/60">
                No projects yet.{" "}
                <Link href="/library" className="text-ivory underline decoration-gold/50 underline-offset-4">
                  Create one
                </Link>{" "}
                to collect related creations — even across universes.
              </p>
            )}
          </section>

          {/* Generation history */}
          <section aria-labelledby="dash-history">
            <h2 id="dash-history" className="eyebrow">
              Generation history
            </h2>
            {jobs.length ? (
              <ul className="mt-5 space-y-3">
                {jobs.map((j) => (
                  <li key={j.id} className="flex items-start gap-3 text-sm">
                    {j.status === "succeeded" ? (
                      <CheckCircle2 aria-label="Succeeded" className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.5} />
                    ) : j.status === "failed" ? (
                      <CircleAlert aria-label="Failed" className="mt-0.5 h-4 w-4 shrink-0 text-red-300" strokeWidth={1.5} />
                    ) : (
                      <Loader2 aria-label="In progress" className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-mist" strokeWidth={1.5} />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-ivory/85">
                        {getUniverse(j.universe)?.name} · {j.output === "plan" ? "Product plan" : "Image"}
                      </p>
                      <p className="truncate text-xs text-mist">
                        {formatDateTime(j.created_at)}
                        {j.status === "failed" ? " · refunded" : ""}
                      </p>
                    </div>
                    {j.creation_id && (
                      <Link href={`/library/${j.creation_id}`} className="text-xs text-ivory/60 hover:text-gold">
                        View
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-sm text-ivory/60">Your generations will be listed here.</p>
            )}
          </section>

          {/* Notifications */}
          <section aria-labelledby="dash-notes">
            <h2 id="dash-notes" className="eyebrow flex items-center gap-2">
              <Bell aria-hidden className="h-3.5 w-3.5" strokeWidth={1.5} /> Notifications {unread > 0 && <span className="text-gold">({unread})</span>}
            </h2>
            {notifications.length ? (
              <ul className="mt-5 space-y-3">
                {notifications.map((n) => (
                  <li key={n.id} className="text-sm">
                    <p className={n.read_at ? "text-ivory/60" : "text-ivory"}>{n.title}</p>
                    {n.body && <p className="text-xs text-mist">{n.body}</p>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-sm text-ivory/60">You&apos;re all caught up.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
