import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getUniverse, universes } from "@/config/universes";
import { getCurrentUser, isServerAdminConfigured } from "@/lib/supabase/server";
import { aiStatus } from "@/lib/ai/registry";
import { getCreation, listCreations, listProjects } from "@/lib/data";
import { Workspace } from "@/components/app/Workspace";
import { ConfigNotice } from "@/components/app/ConfigNotice";
import { CreationTile } from "@/components/app/CreationTile";
import { UniverseGlyph } from "@/components/universe/UniverseGlyph";

type Props = {
  params: Promise<{ universe: string }>;
  searchParams: Promise<{ prompt?: string; from?: string; project?: string }>;
};

export function generateStaticParams() {
  return universes.map((u) => ({ universe: u.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = getUniverse((await params).universe);
  return { title: u ? `${u.name} Studio` : "Studio" };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function UniverseStudio({ params, searchParams }: Props) {
  const u = getUniverse((await params).universe);
  if (!u) notFound();
  const sp = await searchParams;
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) redirect(`/login?next=/studio/${u.slug}`);

  const [projects, recent, from] = await Promise.all([
    listProjects(supabase),
    listCreations(supabase, { universe: u.slug, limit: 8 }),
    sp.from && UUID.test(sp.from) ? getCreation(supabase, sp.from) : Promise.resolve(null),
  ]);

  const ai = aiStatus();
  const canGenerate = isServerAdminConfigured() && (u.workspace.output === "image" ? ai.image : ai.text);
  const fromUniverse = from ? getUniverse(from.universe) : undefined;

  return (
    <div className="mx-auto max-w-[1400px]">
      <header className="flex flex-col gap-6 border-b border-line pb-8 md:flex-row md:items-end md:justify-between">
        <div className="flex items-center gap-5">
          <UniverseGlyph slug={u.slug} className="h-16 w-16" />
          <div>
            <p className="eyebrow eyebrow-gold">
              Universe {u.index} · {u.essence.join(" · ")}
            </p>
            <h1 className="mt-2 font-display text-5xl font-light text-ivory">{u.name}</h1>
            <p className="editorial-italic text-ivory/60">{u.motto}.</p>
          </div>
        </div>
        <nav aria-label="Switch universe" className="flex flex-wrap gap-2">
          {universes.map((x) => (
            <Link
              key={x.slug}
              href={`/studio/${x.slug}`}
              aria-current={x.slug === u.slug ? "page" : undefined}
              className={
                x.slug === u.slug
                  ? "rounded-full border border-gold px-3 py-1.5 text-xs text-gold"
                  : "rounded-full border border-line-strong px-3 py-1.5 text-xs text-ivory/60 hover:text-ivory"
              }
            >
              {x.name}
            </Link>
          ))}
        </nav>
      </header>

      <div className="mt-8">
        <ConfigNotice output={u.workspace.output} />
      </div>

      <div className="mt-10">
        <Workspace
          key={`${u.slug}-${from?.id ?? ""}`}
          universe={u.slug}
          projects={projects.map((p) => ({ id: p.id, name: p.name }))}
          canGenerate={canGenerate}
          initialPrompt={sp.prompt?.slice(0, 2000)}
          initialProjectId={sp.project && UUID.test(sp.project) ? sp.project : (from?.project_id ?? null)}
          initialReference={
            from
              ? {
                  kind: "creation",
                  id: from.id,
                  previewUrl: from.imageUrl,
                  label: from.title,
                  universe: from.universe,
                  refine: false,
                }
              : null
          }
        />
        {from && fromUniverse && (
          <p className="mt-4 text-xs text-mist">
            Continuing from a {fromUniverse.name} creation — its aesthetic will guide this {u.name} design.
          </p>
        )}
      </div>

      <section aria-labelledby="studio-recent" className="mt-20">
        <div className="flex items-baseline justify-between">
          <h2 id="studio-recent" className="eyebrow">
            Your {u.name} history
          </h2>
          <Link href={`/library?universe=${u.slug}`} className="text-xs text-ivory/60 hover:text-gold">
            View all →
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
          <p className="mt-5 text-sm text-ivory/60">Nothing here yet — your {u.name.toLowerCase()} creations will gather here.</p>
        )}
      </section>
    </div>
  );
}
