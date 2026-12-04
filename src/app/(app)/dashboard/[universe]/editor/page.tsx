import type { Metadata } from "next";
import Link from "next/link";
import { ImagePlus, Sparkles } from "lucide-react";
import { getUniverse } from "@/config/universes";
import { galleryFor, getGalleryDesign } from "@/config/gallery";
import { loadUniversePage, UUID_RE } from "@/lib/universe-page";
import { workspaceContext } from "@/lib/workspace-props";
import { getCreation, listCreations } from "@/lib/data";
import { productPlanSchema } from "@/lib/generation-schema";
import { Workspace, type WorkspaceReference } from "@/components/app/Workspace";
import { ConfigNotice } from "@/components/app/ConfigNotice";
import { GalleryArt } from "@/components/gallery/GalleryArt";
import { PlanView } from "@/components/app/PlanView";
import { CreationTile } from "@/components/app/CreationTile";

type Props = {
  params: Promise<{ universe: string }>;
  searchParams: Promise<{ design?: string; creation?: string; from?: string; mode?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = getUniverse((await params).universe);
  return { title: u ? `${u.name} Editor` : "Editor" };
}

const editorFocus: Record<string, string> = {
  fashion: "Clothing, outfit, fabric, colour, pattern and silhouette",
  architecture: "Building type, style, materials, exterior and spatial concept",
  accessories: "Product category, shape, materials, finish and stones",
  interior: "Room, furniture, lighting, layout, colour and décor",
  digital: "Project type, platform, features, audience, stack and design direction",
};

export default async function EditorPage({ params, searchParams }: Props) {
  const { u, supabase } = await loadUniversePage(params, "editor");
  const sp = await searchParams;
  const base = `/dashboard/${u.slug}`;
  const { canGenerate, settings, projects } = await workspaceContext(supabase, u);

  // Resolve the editor's base: a gallery design, an own creation in this
  // universe (refine), or a creation from another universe (inspiration).
  const design = sp.design ? getGalleryDesign(sp.design) : undefined;
  const galleryBase = design && design.universe === u.slug ? design : undefined;
  const creationId = sp.creation && UUID_RE.test(sp.creation) ? sp.creation : sp.from && UUID_RE.test(sp.from) ? sp.from : undefined;
  const creation = creationId ? await getCreation(supabase, creationId) : null;

  let reference: WorkspaceReference | null = null;
  let initialCategory: string | undefined;
  let initialOptions: Record<string, string | string[]> = settings.preferences;
  let initialPrompt: string | undefined;
  if (galleryBase) {
    reference = { kind: "gallery", id: galleryBase.id, label: galleryBase.title, category: galleryBase.category, palette: galleryBase.palette };
    initialCategory = galleryBase.category;
    initialOptions = galleryBase.options;
    initialPrompt = galleryBase.prompt;
  } else if (creation) {
    const sameUniverse = creation.universe === u.slug;
    reference = {
      kind: "creation",
      id: creation.id,
      previewUrl: creation.imageUrl,
      label: creation.title,
      universe: creation.universe,
      refine: sameUniverse && creation.output === "image",
    };
    if (sameUniverse) {
      initialCategory = creation.category ?? undefined;
      initialOptions = Object.fromEntries(
        Object.entries(creation.options ?? {}).filter(([k]) => u.workspace.fields.some((f) => f.id === k)),
      ) as Record<string, string | string[]>;
      initialPrompt = creation.prompt;
    }
  }
  const hasBase = Boolean(reference) || sp.mode === "blank";

  if (!hasBase) {
    const [featured, mine] = [galleryFor(u.slug).filter((d) => d.featured).slice(0, 4), await listCreations(supabase, { universe: u.slug, limit: 4 })];
    return (
      <div className="space-y-10">
        <div>
          <p className="eyebrow text-[var(--u-accent)]">{u.name} Editor</p>
          <h2 className="mt-2 font-display text-4xl font-light text-ivory">What would you like to edit?</h2>
          <p className="mt-2 max-w-2xl text-sm text-ivory/60">Specialised controls: {editorFocus[u.slug]}.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Link href={`${base}/editor?mode=blank`} className="flex items-center gap-4 rounded-[var(--radius-soft)] border border-line p-6 transition-colors hover:border-[var(--u-accent)]">
            <ImagePlus aria-hidden className="h-7 w-7 text-[var(--u-accent)]" strokeWidth={1.3} />
            <span>
              <span className="block font-display text-2xl text-ivory">Upload a reference</span>
              <span className="text-sm text-ivory/60">
                {u.workspace.referenceImage ? u.workspace.referenceImage.hint : "Describe an existing product to refine."}
              </span>
            </span>
          </Link>
          <Link href={`${base}/create`} className="flex items-center gap-4 rounded-[var(--radius-soft)] border border-line p-6 transition-colors hover:border-[var(--u-accent)]">
            <Sparkles aria-hidden className="h-7 w-7 text-[var(--u-accent)]" strokeWidth={1.3} />
            <span>
              <span className="block font-display text-2xl text-ivory">Start from scratch</span>
              <span className="text-sm text-ivory/60">A blank canvas in AI Create.</span>
            </span>
          </Link>
        </div>
        <section aria-labelledby="ed-gallery">
          <div className="flex items-baseline justify-between">
            <h3 id="ed-gallery" className="eyebrow">
              Edit a gallery design
            </h3>
            <Link href={`${base}/gallery`} className="text-xs text-ivory/60 hover:text-[var(--u-accent)]">
              Browse gallery →
            </Link>
          </div>
          <ul className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {featured.map((d) => (
              <li key={d.id}>
                <Link href={`${base}/editor?design=${d.id}`} className="group block overflow-hidden rounded-[var(--radius-soft)] border border-line hover:border-[var(--u-accent)]">
                  <div className="aspect-[4/3]">
                    <GalleryArt universe={u.slug} category={d.category} palette={d.palette} title={d.title} />
                  </div>
                  <p className="truncate p-3 text-sm text-ivory">{d.title}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="ed-mine">
          <h3 id="ed-mine" className="eyebrow">
            Edit one of your creations
          </h3>
          {mine.length ? (
            <ul className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {mine.map((c) => (
                <li key={c.id}>
                  <CreationTile c={c} href={`${base}/editor?creation=${c.id}`} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-ivory/60">Your {u.name.toLowerCase()} creations will appear here.</p>
          )}
        </section>
      </div>
    );
  }

  const plan = creation?.output === "plan" ? productPlanSchema.safeParse(creation.plan) : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="eyebrow text-[var(--u-accent)]">{u.name} Editor</p>
          <h2 className="mt-2 font-display text-4xl font-light text-ivory">
            {galleryBase ? galleryBase.title : creation ? creation.title : "New edit"}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-ivory/60">
            {galleryBase
              ? "Curated gallery design — every property below is editable."
              : creation && creation.universe !== u.slug
                ? `Bringing a ${getUniverse(creation.universe)?.name} creation into ${u.name}: its aesthetic guides this design.`
                : creation
                  ? "Your creation — describe the modifications to apply."
                  : "Upload a reference and describe what to create from it."}
          </p>
        </div>
        <Link href={`${base}/editor`} className="text-sm text-ivory/60 hover:text-[var(--u-accent)]">
          Change base →
        </Link>
      </div>

      {(galleryBase || creation) && (
        <div className="overflow-hidden rounded-[var(--radius-soft)] border border-line bg-ink-900">
          {galleryBase ? (
            <div className="mx-auto aspect-[16/7] max-h-[360px]">
              <GalleryArt universe={u.slug} category={galleryBase.category} palette={galleryBase.palette} title={galleryBase.title} />
            </div>
          ) : creation?.output === "image" && creation.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={creation.imageUrl} alt={creation.title} className="mx-auto max-h-[420px] w-full object-contain" />
          ) : plan?.success ? (
            <div className="max-h-[420px] overflow-y-auto p-6">
              <PlanView plan={plan.data} />
            </div>
          ) : (
            <p className="p-6 text-sm text-mist">Preview unavailable for this creation.</p>
          )}
        </div>
      )}

      <ConfigNotice output={u.workspace.output} />
      <Workspace
        key={`editor-${u.slug}-${reference?.kind ?? "blank"}-${reference?.id ?? ""}`}
        universe={u.slug}
        variant="editor"
        projects={projects}
        canGenerate={canGenerate}
        initialPrompt={initialPrompt}
        initialCategory={initialCategory ?? settings.default_category}
        initialOptions={initialOptions}
        initialAspect={settings.default_aspect}
        initialProjectId={creation?.project_id ?? settings.default_project_id}
        initialReference={reference}
      />
    </div>
  );
}
