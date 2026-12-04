import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ImageOff } from "lucide-react";
import { getUniverse, universes } from "@/config/universes";
import { getCurrentUser } from "@/lib/supabase/server";
import { getCreation, listProjects } from "@/lib/data";
import { formatDateTime } from "@/lib/format";
import { productPlanSchema } from "@/lib/generation-schema";
import { PlanView } from "@/components/app/PlanView";
import { CreationActions } from "@/components/app/CreationActions";
import { UniverseGlyph } from "@/components/universe/UniverseGlyph";

export const metadata: Metadata = { title: "Creation" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function CreationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) redirect(`/login?next=/library/${id}`);
  const [c, projects] = await Promise.all([getCreation(supabase, id), listProjects(supabase)]);
  if (!c) notFound(); // RLS: other users' creations are indistinguishable from missing ones

  const u = getUniverse(c.universe);
  const plan = c.output === "plan" ? productPlanSchema.safeParse(c.plan) : null;
  const opts = Object.entries(c.options ?? {}).filter(([, v]) => v !== "" && v !== null && !(Array.isArray(v) && !v.length));

  return (
    <div className="mx-auto max-w-[1400px]">
      <Link href="/library" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-mist hover:text-ivory">
        <ArrowLeft aria-hidden className="h-3.5 w-3.5" /> Library
      </Link>

      <div className="mt-8 grid gap-12 xl:grid-cols-12">
        <div className="xl:col-span-8">
          {c.output === "image" ? (
            c.imageUrl ? (
              <a href={c.imageUrl} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-[var(--radius-soft)] border border-line bg-ink-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.imageUrl} alt={c.title} className="mx-auto max-h-[80svh] w-full object-contain" />
                <span className="sr-only">Open full-size image in a new tab</span>
              </a>
            ) : (
              <div className="flex aspect-square flex-col items-center justify-center gap-3 rounded-[var(--radius-soft)] border border-line text-mist">
                <ImageOff aria-hidden className="h-8 w-8" strokeWidth={1.2} />
                <p className="text-sm">This image is no longer available.</p>
              </div>
            )
          ) : plan?.success ? (
            <div className="rounded-[var(--radius-soft)] border border-line bg-ink-900 p-6 md:p-10">
              <PlanView plan={plan.data} />
            </div>
          ) : (
            <p className="text-mist">This plan could not be displayed.</p>
          )}
        </div>

        <aside className="space-y-10 xl:col-span-4">
          <div>
            <div className="flex items-center gap-3">
              {u && <UniverseGlyph slug={u.slug} className="h-8 w-8" />}
              <p className="eyebrow eyebrow-gold">{u?.name} Universe</p>
            </div>
            <h1 className="mt-4 font-display text-4xl font-light leading-tight text-ivory">{c.title}</h1>
            <p className="mt-2 text-xs text-mist">{formatDateTime(c.created_at)}</p>
          </div>

          <CreationActions id={c.id} title={c.title} favorite={c.is_favorite} projectId={c.project_id} projects={projects.map((p) => ({ id: p.id, name: p.name }))} />

          <div>
            <h2 className="eyebrow">Brief</h2>
            <p className="mt-3 text-sm leading-relaxed text-ivory/80">{c.prompt}</p>
            {opts.length > 0 && (
              <dl className="mt-5 grid grid-cols-2 gap-3 text-xs">
                {opts.map(([k, v]) => (
                  <div key={k}>
                    <dt className="uppercase tracking-[0.16em] text-mist">{k.replace(/([A-Z])/g, " $1")}</dt>
                    <dd className="mt-1 text-ivory/80">{Array.isArray(v) ? v.join(", ") : String(v).replace(/-/g, " ")}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div>
            <h2 className="eyebrow">Continue this idea</h2>
            <ul className="mt-4 grid grid-cols-2 gap-2">
              {universes.map((x) => (
                <li key={x.slug}>
                  <Link
                    href={`/studio/${x.slug}?from=${c.id}`}
                    className="flex items-center gap-2 rounded-[var(--radius-soft)] border border-line px-3 py-2 text-sm text-ivory/75 transition-colors hover:border-gold/50 hover:text-ivory"
                  >
                    <UniverseGlyph slug={x.slug} className="h-4 w-4" />
                    {x.slug === c.universe ? "Iterate" : x.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
