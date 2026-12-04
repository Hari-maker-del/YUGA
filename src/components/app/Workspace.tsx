"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { AlertCircle, ArrowUpRight, ImagePlus, Loader2, RefreshCw, Sparkles, Wand2, X } from "lucide-react";
import { getUniverse, universes, type UniverseSlug, type WorkspaceField } from "@/config/universes";
import type { ProductPlan } from "@/lib/generation-schema";
import { UniverseGlyph } from "@/components/universe/UniverseGlyph";
import { PlanView } from "./PlanView";
import { GalleryArt } from "@/components/gallery/GalleryArt";
import { planToMarkdown } from "@/lib/plan-markdown";
import { cn } from "@/lib/cn";

type Ratio = "1:1" | "3:4" | "4:3" | "16:9";
type Reference =
  | { kind: "gallery"; id: string; label: string; category: string; palette: [string, string, string] }
  | { kind: "asset"; id: string; previewUrl: string | null; label: string }
  | { kind: "creation"; id: string; previewUrl: string | null; label: string; universe: UniverseSlug; refine: boolean };

type Result = {
  id: string;
  title: string;
  output: "image" | "plan";
  imageUrl?: string;
  plan?: ProductPlan;
  /** The exact request that produced this result (used for variations) */
  request: Record<string, unknown>;
};

type Props = {
  universe: UniverseSlug;
  projects: { id: string; name: string }[];
  canGenerate: boolean;
  /** "create" starts from scratch; "editor" works on a base design */
  variant?: "create" | "editor";
  initialPrompt?: string;
  initialCategory?: string | null;
  initialOptions?: Record<string, string | string[]>;
  initialAspect?: Ratio | null;
  initialReference?: Reference | null;
  initialProjectId?: string | null;
};

export type WorkspaceReference = Reference;

const ratios: Ratio[] = ["1:1", "3:4", "4:3", "16:9"];
const phases = {
  image: ["Reading your brief", "Composing the concept", "Rendering materials and light", "Refining details", "Saving privately"],
  plan: ["Understanding your idea", "Structuring requirements", "Planning features and screens", "Designing the data model", "Writing your plan"],
};

const controlCls =
  "w-full rounded-[var(--radius-soft)] border border-line-strong bg-ink-900 px-3 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none";

function Field({
  field,
  value,
  onChange,
}: {
  field: WorkspaceField;
  value: string | string[] | undefined;
  onChange: (v: string | string[]) => void;
}) {
  const id = `f-${field.id}`;
  if (field.kind === "select") {
    return (
      <div>
        <label htmlFor={id} className="eyebrow">
          {field.label}
        </label>
        <select id={id} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} className={cn(controlCls, "mt-2")}>
          <option value="">Any</option>
          {field.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
    );
  }
  if (field.kind === "text") {
    return (
      <div>
        <label htmlFor={id} className="eyebrow">
          {field.label}
        </label>
        <input
          id={id}
          value={(value as string) ?? ""}
          maxLength={field.maxLength ?? 120}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={cn(controlCls, "mt-2 placeholder:text-mist/60")}
        />
      </div>
    );
  }
  const selected = Array.isArray(value) ? value : [];
  const max = field.max ?? 6;
  return (
    <fieldset>
      <legend className="eyebrow">
        {field.label} <span className="normal-case tracking-normal text-mist/70">· up to {max}</span>
      </legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {field.options.map((o) => {
          const on = selected.includes(o.value);
          const disabled = !on && selected.length >= max;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              disabled={disabled}
              onClick={() => onChange(on ? selected.filter((v) => v !== o.value) : [...selected, o.value])}
              className={cn(
                "min-h-9 rounded-full border px-3 text-xs transition-colors",
                on ? "border-gold bg-gold/10 text-gold" : "border-line-strong text-ivory/70 hover:border-ivory",
                disabled && "cursor-not-allowed opacity-40",
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function download(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Workspace({
  universe: slug,
  projects,
  canGenerate,
  variant = "create",
  initialPrompt,
  initialCategory,
  initialOptions,
  initialAspect,
  initialReference,
  initialProjectId,
}: Props) {
  const u = getUniverse(slug)!;
  const ws = u.workspace;
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);

  const [category, setCategory] = useState(
    initialCategory && ws.categories.some((c) => c.value === initialCategory) ? initialCategory : ws.categories[0].value,
  );
  const [options, setOptions] = useState<Record<string, string | string[]>>(initialOptions ?? {});
  const [prompt, setPrompt] = useState(initialPrompt ?? "");
  const [instructions, setInstructions] = useState("");
  const [ratio, setRatio] = useState<Ratio>(
    initialAspect ?? (slug === "architecture" || slug === "interior" ? "4:3" : slug === "fashion" ? "3:4" : "1:1"),
  );
  const isEditor = variant === "editor";
  const [projectId, setProjectId] = useState<string>(initialProjectId ?? "");
  const [reference, setReference] = useState<Reference | null>(initialReference ?? null);
  const [status, setStatus] = useState<"idle" | "uploading" | "generating">("idle");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (status !== "generating") return;
    const started = Date.now();
    const t = window.setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => window.clearInterval(t);
  }, [status]);

  const busy = status !== "idle";
  const isImage = ws.output === "image";
  const mode: "generate" | "edit" =
    reference?.kind === "asset" || (reference?.kind === "creation" && reference.refine) ? "edit" : "generate";
  const phaseList = phases[ws.output];
  const phase = phaseList[Math.min(phaseList.length - 1, Math.floor(elapsed / (isImage ? 9 : 6)))];

  async function upload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setError("Images must be 10 MB or smaller.");
      return;
    }
    setStatus("uploading");
    setError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/uploads", { method: "POST", body });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; id?: string; previewUrl?: string; message?: string } | null;
      if (!res.ok || !data?.ok || !data.id) throw new Error(data?.message ?? "Upload failed.");
      setReference({ kind: "asset", id: data.id, previewUrl: data.previewUrl ?? null, label: file.name });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setStatus("idle");
    }
  }

  async function send(payload: Record<string, unknown>) {
    setStatus("generating");
    setElapsed(0);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, idempotencyKey: crypto.randomUUID() }),
      });
      const data = (await res.json().catch(() => null)) as
        | { ok: true; creation: Omit<Result, "request"> }
        | { ok: false; message: string }
        | null;
      if (!data) throw new Error("The server returned an unexpected response.");
      if (!data.ok) throw new Error(data.message);
      setResults((r) => [{ ...data.creation, request: payload }, ...r]);
      setNotice(`Saved to your library · ${ws.cost} credit used.`);
      router.refresh(); // refresh the credit balance in the header
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed.");
      router.refresh();
    } finally {
      setStatus("idle");
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const brief = prompt.trim();
    const mods = instructions.trim();
    const fullPrompt = mode === "edit" ? mods || brief : mods ? `${brief} Modifications: ${mods}` : brief;
    if (fullPrompt.length < 8) {
      setError(
        mode === "edit"
          ? "Describe the changes you want (at least 8 characters)."
          : "Describe your idea in a little more detail (at least 8 characters).",
      );
      return;
    }
    void send({
      universe: slug,
      category,
      options,
      prompt: fullPrompt.slice(0, 2000),
      aspectRatio: ratio,
      mode,
      projectId: projectId || null,
      sourceAssetId: reference?.kind === "asset" ? reference.id : null,
      sourceCreationId: reference?.kind === "creation" ? reference.id : null,
      galleryDesignId: reference?.kind === "gallery" ? reference.id : null,
    });
  }

  /** Download the current design specification (works without AI). */
  function exportSpec() {
    const label = (fieldId: string, v: string) => {
      const f = ws.fields.find((x) => x.id === fieldId);
      return f && f.kind !== "text" ? (f.options.find((o) => o.value === v)?.label ?? v) : v;
    };
    const properties = Object.fromEntries(
      Object.entries(options)
        .filter(([, v]) => (Array.isArray(v) ? v.length : v))
        .map(([k, v]) => [ws.fields.find((f) => f.id === k)?.label ?? k, Array.isArray(v) ? v.map((x) => label(k, x)) : label(k, v)]),
    );
    const spec = {
      yuga: `${u.name} Universe design specification`,
      [ws.categoryLabel]: ws.categories.find((c) => c.value === category)?.label,
      properties,
      brief: prompt.trim(),
      modifications: instructions.trim() || undefined,
      format: isImage ? ratio : undefined,
      basedOn: reference ? reference.label : undefined,
      exportedAt: new Date().toISOString(),
    };
    download(`yuga-${slug}-spec.json`, JSON.stringify(spec, null, 2), "application/json");
    setNotice("Specification exported.");
  }

  function refine(r: Result) {
    setReference({ kind: "creation", id: r.id, previewUrl: r.imageUrl ?? null, label: r.title, universe: slug, refine: isImage });
    setNotice(isImage ? "Refining: describe what to change, then generate." : "Iterating on this plan: describe what to change.");
    document.getElementById("prompt")?.focus();
  }

  return (
    <div className="grid gap-10 xl:grid-cols-12">
      {/* ── Controls ───────────────────────────────────────────── */}
      <form onSubmit={onSubmit} className="space-y-8 xl:col-span-5" aria-describedby="ws-status">
        <div>
          <label htmlFor="category" className="eyebrow eyebrow-gold">
            {ws.categoryLabel}
          </label>
          <select id="category" value={category} onChange={(e) => setCategory(e.target.value)} className={cn(controlCls, "mt-2 text-base")}>
            {ws.categories.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="prompt" className="eyebrow eyebrow-gold">
              {mode === "edit" ? "Original brief" : isEditor ? "Design brief" : ws.promptLabel}
            </label>
            <span className="text-xs tabular-nums text-mist">{prompt.length} / 2000</span>
          </div>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={isImage ? 5 : 7}
            maxLength={2000}
            placeholder={ws.promptPlaceholder}
            className={cn(controlCls, "mt-2 resize-y text-base leading-relaxed placeholder:text-mist/60")}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {ws.examples.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setPrompt(ex)}
                className="rounded-full border border-line px-3 py-1.5 text-left text-xs text-ivory/60 transition-colors hover:border-gold/50 hover:text-ivory"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        {(isEditor || mode === "edit") && (
          <div>
            <label htmlFor="instructions" className="eyebrow eyebrow-gold">
              AI modification instructions
            </label>
            <textarea
              id="instructions"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={3}
              maxLength={600}
              placeholder={
                mode === "edit"
                  ? "What should change? e.g. make it midnight blue, add a high slit"
                  : "Optional: how should this design change? e.g. warmer palette, more minimal"
              }
              className={cn(controlCls, "mt-2 resize-y text-base leading-relaxed placeholder:text-mist/60")}
            />
          </div>
        )}

        {/* Reference: upload, refine, or cross-universe inspiration */}
        {(ws.referenceImage || reference) && (
          <div>
            <p className="eyebrow">{ws.referenceImage ? ws.referenceImage.label : "Inspiration"}</p>
            {reference ? (
              <div className="mt-2 flex items-center gap-4 rounded-[var(--radius-soft)] border border-line-strong p-3">
                {reference.kind === "gallery" ? (
                  <div className="h-16 w-16 overflow-hidden rounded">
                    <GalleryArt universe={slug} category={reference.category} palette={reference.palette} title={reference.label} />
                  </div>
                ) : reference.previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={reference.previewUrl} alt="" className="h-16 w-16 rounded object-cover" />
                ) : (
                  <UniverseGlyph slug={reference.kind === "creation" ? reference.universe : slug} className="h-12 w-12" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-ivory">{reference.label}</p>
                  <p className="text-xs text-mist">
                    {reference.kind === "gallery"
                      ? "Curated gallery design · used as reference"
                      : mode === "edit"
                        ? "Used as the starting image"
                        : `Aesthetic carried over from ${getUniverse(reference.kind === "creation" ? reference.universe : slug)?.name}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReference(null)}
                  className="flex h-9 w-9 items-center justify-center text-mist hover:text-ivory"
                  aria-label="Remove reference"
                >
                  <X aria-hidden className="h-4 w-4" />
                </button>
              </div>
            ) : (
              ws.referenceImage && (
                <>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => fileInput.current?.click()}
                    className="mt-2 flex w-full items-center gap-3 rounded-[var(--radius-soft)] border border-dashed border-line-strong p-4 text-left text-sm text-ivory/70 transition-colors hover:border-gold/60 hover:text-ivory disabled:opacity-50"
                  >
                    {status === "uploading" ? (
                      <Loader2 aria-hidden className="h-5 w-5 animate-spin text-gold" />
                    ) : (
                      <ImagePlus aria-hidden className="h-5 w-5 text-gold" strokeWidth={1.5} />
                    )}
                    <span>
                      {status === "uploading" ? "Uploading privately…" : "Upload an image"}
                      <span className="block text-xs text-mist">{ws.referenceImage.hint} PNG, JPEG or WebP · 10 MB max.</span>
                    </span>
                  </button>
                  <input
                    ref={fileInput}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    tabIndex={-1}
                    aria-hidden="true"
                    onChange={upload}
                  />
                </>
              )
            )}
          </div>
        )}

        <details className="group rounded-[var(--radius-soft)] border border-line" open>
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm text-ivory">
            Creative settings
            <span className="text-xs text-mist group-open:hidden">Show</span>
            <span className="hidden text-xs text-mist group-open:inline">Hide</span>
          </summary>
          <div className="space-y-6 border-t border-line p-4">
            {ws.fields.map((f) => (
              <Field key={f.id} field={f} value={options[f.id]} onChange={(v) => setOptions((o) => ({ ...o, [f.id]: v }))} />
            ))}
            {isImage && (
              <fieldset>
                <legend className="eyebrow">Format</legend>
                <div className="mt-2 flex gap-2">
                  {ratios.map((r) => (
                    <button
                      key={r}
                      type="button"
                      aria-pressed={ratio === r}
                      onClick={() => setRatio(r)}
                      className={cn(
                        "min-h-9 min-w-14 rounded-full border px-3 text-xs tabular-nums transition-colors",
                        ratio === r ? "border-gold text-gold" : "border-line-strong text-ivory/70 hover:border-ivory",
                      )}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}
            <div>
              <label htmlFor="project" className="eyebrow">
                Save to project
              </label>
              <select id="project" value={projectId} onChange={(e) => setProjectId(e.target.value)} className={cn(controlCls, "mt-2")}>
                <option value="">Unsorted</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </details>

        {u.disclaimer && <p className="text-xs leading-relaxed text-mist">{u.disclaimer}</p>}

        <div>
          <button
            type="submit"
            disabled={busy || !canGenerate}
            className="flex h-14 w-full items-center justify-center gap-3 rounded-full bg-ivory text-[11px] uppercase tracking-[0.24em] text-void transition-colors hover:bg-gold disabled:cursor-not-allowed disabled:opacity-50"
          >
            {status === "generating" ? (
              <>
                <Loader2 aria-hidden className="h-4 w-4 animate-spin" />
                {isImage ? "Creating" : "Planning"}
              </>
            ) : (
              <>
                <Sparkles aria-hidden className="h-4 w-4" strokeWidth={1.5} />
                {mode === "edit" ? "Apply changes" : isImage ? "Generate concept" : "Generate plan"} · {ws.cost} credit
              </>
            )}
          </button>
          <button
            type="button"
            onClick={exportSpec}
            className="mt-3 w-full rounded-full border border-line-strong py-3 text-[11px] uppercase tracking-[0.22em] text-ivory/75 transition-colors hover:border-gold hover:text-gold"
          >
            Export specification
          </button>
          <div id="ws-status" aria-live="polite" className="mt-4 min-h-6 text-sm">
            {!canGenerate && <p className="text-mist">Generation isn&apos;t enabled on this deployment yet — nothing will be charged.</p>}
            {error && (
              <p role="alert" className="flex gap-2 text-red-300">
                <AlertCircle aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </p>
            )}
            {notice && !error && <p className="text-ivory/70">{notice}</p>}
          </div>
        </div>
      </form>

      {/* ── Canvas & results ───────────────────────────────────── */}
      <section aria-label="Results" className="xl:col-span-7">
        {status === "generating" && (
          <div className="flex min-h-[420px] flex-col items-center justify-center rounded-[var(--radius-soft)] border border-line bg-ink-900 p-10 text-center">
            <div className="relative h-24 w-24">
              <span className="absolute inset-0 animate-[yuga-orbit_6s_linear_infinite] rounded-full border border-gold/30 border-t-gold" />
              <UniverseGlyph slug={slug} className="absolute inset-4 h-16 w-16" />
            </div>
            <p className="mt-8 font-display text-3xl font-light text-ivory">{phase}…</p>
            <p className="mt-2 text-sm tabular-nums text-mist">{elapsed}s · this usually takes {isImage ? "20–60" : "15–40"} seconds</p>
          </div>
        )}

        {status !== "generating" && results.length === 0 && (
          <div className="flex min-h-[420px] flex-col items-center justify-center rounded-[var(--radius-soft)] border border-dashed border-line-strong p-10 text-center">
            <UniverseGlyph slug={slug} className="h-20 w-20" />
            <p className="mt-8 font-display text-3xl font-light text-ivory">{u.headline}</p>
            <p className="mt-3 max-w-md text-sm text-ivory/60">
              {isImage
                ? "Your concept will appear here and be saved privately to your library."
                : "Your structured product plan will appear here and be saved to your library."}
            </p>
          </div>
        )}

        <ol className="space-y-8">
          {results.map((r, i) => (
            <li key={r.id} className="overflow-hidden rounded-[var(--radius-soft)] border border-line bg-ink-900">
              {r.output === "image" && r.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.imageUrl} alt={r.title} className="w-full bg-ink-800 object-contain" />
              )}
              {r.output === "plan" && r.plan && <PlanView plan={r.plan} className="p-6 md:p-8" />}
              <div className="flex flex-wrap items-center gap-3 border-t border-line p-4">
                <p className="mr-auto min-w-0 truncate text-sm text-ivory">
                  {i === 0 ? "Latest · " : ""}
                  {r.title}
                </p>
                <button type="button" onClick={() => refine(r)} className="inline-flex items-center gap-2 rounded-full border border-line-strong px-3 py-1.5 text-xs text-ivory/80 hover:border-gold hover:text-gold">
                  <Wand2 aria-hidden className="h-3.5 w-3.5" /> Refine
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void send(r.request)}
                  className="inline-flex items-center gap-2 rounded-full border border-line-strong px-3 py-1.5 text-xs text-ivory/80 hover:border-gold hover:text-gold disabled:opacity-40"
                >
                  <RefreshCw aria-hidden className="h-3.5 w-3.5" /> Variation
                </button>
                {r.imageUrl && (
                  <a href={r.imageUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-line-strong px-3 py-1.5 text-xs text-ivory/80 hover:border-gold hover:text-gold">
                    Open full size
                  </a>
                )}
                {r.plan && (
                  <button
                    type="button"
                    onClick={() => download(`yuga-plan-${r.id.slice(0, 8)}.md`, planToMarkdown(r.plan!), "text/markdown")}
                    className="inline-flex items-center gap-2 rounded-full border border-line-strong px-3 py-1.5 text-xs text-ivory/80 hover:border-gold hover:text-gold"
                  >
                    Export Markdown
                  </button>
                )}
                <Link href={`/dashboard/${slug}/creations/${r.id}`} className="inline-flex items-center gap-2 rounded-full border border-line-strong px-3 py-1.5 text-xs text-ivory/80 hover:border-gold hover:text-gold">
                  Open <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3">
                <span className="text-xs text-mist">Continue in</span>
                {universes
                  .filter((x) => x.slug !== slug)
                  .map((x) => (
                    <Link
                      key={x.slug}
                      href={`/dashboard/${x.slug}/editor?from=${r.id}`}
                      className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs text-ivory/70 hover:text-gold"
                    >
                      <UniverseGlyph slug={x.slug} className="h-4 w-4" /> {x.name}
                    </Link>
                  ))}
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
