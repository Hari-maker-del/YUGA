import type { Metadata } from "next";
import Link from "next/link";
import { getUniverse } from "@/config/universes";
import { getGalleryDesign } from "@/config/gallery";
import { loadUniversePage } from "@/lib/universe-page";
import { workspaceContext } from "@/lib/workspace-props";
import { Workspace } from "@/components/app/Workspace";
import { ConfigNotice } from "@/components/app/ConfigNotice";

type Props = {
  params: Promise<{ universe: string }>;
  searchParams: Promise<{ prompt?: string; category?: string; reference?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = getUniverse((await params).universe);
  return { title: u ? `Create · ${u.name}` : "Create" };
}

/** AI Create — start from scratch (optionally with a gallery design as reference). */
export default async function CreatePage({ params, searchParams }: Props) {
  const { u, supabase } = await loadUniversePage(params, "create");
  const sp = await searchParams;
  const { canGenerate, settings, projects } = await workspaceContext(supabase, u);
  const ref = sp.reference ? getGalleryDesign(sp.reference) : undefined;
  const reference = ref && ref.universe === u.slug ? ref : undefined;
  const category = sp.category ?? settings.default_category ?? undefined;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="eyebrow text-[var(--u-accent)]">AI Create</p>
          <h2 className="mt-2 font-display text-4xl font-light text-ivory">Start from a blank canvas.</h2>
          <p className="mt-2 max-w-2xl text-sm text-ivory/60">
            Choose a {u.workspace.categoryLabel.toLowerCase()}, set the details and describe your idea.
            {reference ? ` “${reference.title}” is attached as a reference.` : ""}
          </p>
        </div>
        <Link href={`/dashboard/${u.slug}/gallery`} className="text-sm text-ivory/60 hover:text-[var(--u-accent)]">
          Or start from a gallery design →
        </Link>
      </div>
      <ConfigNotice output={u.workspace.output} />
      <Workspace
        key={`create-${u.slug}-${reference?.id ?? ""}`}
        universe={u.slug}
        variant="create"
        projects={projects}
        canGenerate={canGenerate}
        initialPrompt={sp.prompt?.slice(0, 2000)}
        initialCategory={category}
        initialOptions={settings.preferences}
        initialAspect={settings.default_aspect}
        initialProjectId={settings.default_project_id}
        initialReference={
          reference ? { kind: "gallery", id: reference.id, label: reference.title, category: reference.category, palette: reference.palette } : null
        }
      />
    </div>
  );
}
