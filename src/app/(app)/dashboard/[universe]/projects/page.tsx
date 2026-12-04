import type { Metadata } from "next";
import Link from "next/link";
import { FolderOpen, Globe2 } from "lucide-react";
import { getUniverse } from "@/config/universes";
import { loadUniversePage } from "@/lib/universe-page";
import { listCreations, listProjects } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { NewProjectForm, ProjectHeaderActions } from "@/components/app/ProjectControls";

type Props = { params: Promise<{ universe: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = getUniverse((await params).universe);
  return { title: u ? `${u.name} projects` : "Projects" };
}

/** Projects relevant to this universe: its own plus shared cross-universe projects. */
export default async function ProjectsPage({ params }: Props) {
  const { u, supabase } = await loadUniversePage(params, "projects");
  const [projects, creations] = await Promise.all([listProjects(supabase), listCreations(supabase, { universe: u.slug, limit: 200 })]);
  const visible = projects.filter((p) => !p.universe || p.universe === u.slug);
  const count = (id: string) => creations.filter((c) => c.project_id === id).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="eyebrow text-[var(--u-accent)]">Projects</p>
          <h2 className="mt-2 font-display text-4xl font-light text-ivory">Collections of related work.</h2>
          <p className="mt-2 max-w-2xl text-sm text-ivory/60">
            Keep a project inside {u.name}, or share it across universes — a villa, its interiors and its jewellery can live
            in one project.
          </p>
        </div>
        <div className="w-full max-w-xs rounded-[var(--radius-soft)] border border-line p-3">
          <NewProjectForm universe={u.slug} redirectBase={`/dashboard/${u.slug}/creations?project=`} />
        </div>
      </div>

      {visible.length ? (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((p) => (
            <li key={p.id} className="rounded-[var(--radius-soft)] border border-line bg-ink-900 p-6">
              <div className="flex items-start justify-between gap-3">
                <Link href={`/dashboard/${u.slug}/creations?project=${p.id}`} className="group min-w-0">
                  <p className="flex items-center gap-2 font-display text-2xl text-ivory group-hover:text-[var(--u-accent)]">
                    <FolderOpen aria-hidden className="h-5 w-5 shrink-0 text-[var(--u-accent)]" strokeWidth={1.4} />
                    <span className="truncate">{p.name}</span>
                  </p>
                  <p className="mt-1 text-xs text-mist">
                    {count(p.id)} {u.name.toLowerCase()} {count(p.id) === 1 ? "creation" : "creations"} · updated {formatDate(p.updated_at)}
                  </p>
                </Link>
                {!p.universe && (
                  <span className="flex shrink-0 items-center gap-1 rounded-full border border-line-strong px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] text-mist" title="Shared across universes">
                    <Globe2 aria-hidden className="h-3 w-3" /> Shared
                  </span>
                )}
              </div>
              <div className="mt-5">
                <ProjectHeaderActions id={p.id} name={p.name} afterDeleteHref={`/dashboard/${u.slug}/projects`} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-[var(--radius-soft)] border border-dashed border-line-strong p-12 text-center">
          <p className="font-display text-3xl font-light text-ivory">No projects yet.</p>
          <p className="mt-2 text-sm text-ivory/60">Create one above, then choose it when you generate or edit.</p>
        </div>
      )}
    </div>
  );
}
