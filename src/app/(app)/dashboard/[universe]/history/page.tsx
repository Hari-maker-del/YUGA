import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, CircleAlert, Loader2 } from "lucide-react";
import { getUniverse } from "@/config/universes";
import { getGalleryDesign } from "@/config/gallery";
import { loadUniversePage } from "@/lib/universe-page";
import { listJobs } from "@/lib/data";
import { formatDateTime } from "@/lib/format";

type Props = { params: Promise<{ universe: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = getUniverse((await params).universe);
  return { title: u ? `${u.name} history` : "History" };
}

/** Generation and editing history for this universe (server-recorded jobs). */
export default async function HistoryPage({ params }: Props) {
  const { u, supabase } = await loadUniversePage(params, "history");
  const jobs = await listJobs(supabase, 100, u.slug);
  const base = `/dashboard/${u.slug}`;

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow text-[var(--u-accent)]">History</p>
        <h2 className="mt-2 font-display text-4xl font-light text-ivory">Every generation and edit.</h2>
        <p className="mt-2 text-sm text-ivory/60">Failed attempts are refunded automatically and listed here for transparency.</p>
      </div>
      {jobs.length ? (
        <div className="overflow-x-auto rounded-[var(--radius-soft)] border border-line">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">{u.name} generation history</caption>
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-[0.16em] text-mist">
                <th scope="col" className="px-4 py-3 font-normal">Status</th>
                <th scope="col" className="px-4 py-3 font-normal">Type</th>
                <th scope="col" className="px-4 py-3 font-normal">Brief</th>
                <th scope="col" className="px-4 py-3 font-normal">When</th>
                <th scope="col" className="px-4 py-3 text-right font-normal">Credits</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((j) => {
                const gallery = j.params?.galleryDesignId ? getGalleryDesign(j.params.galleryDesignId) : undefined;
                return (
                  <tr key={j.id} className="border-b border-line/60 align-top">
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-2">
                        {j.status === "succeeded" ? (
                          <CheckCircle2 aria-hidden className="h-4 w-4 text-[var(--u-accent)]" strokeWidth={1.5} />
                        ) : j.status === "failed" ? (
                          <CircleAlert aria-hidden className="h-4 w-4 text-red-300" strokeWidth={1.5} />
                        ) : (
                          <Loader2 aria-hidden className="h-4 w-4 animate-spin text-mist" strokeWidth={1.5} />
                        )}
                        <span className="capitalize text-ivory/85">{j.status}</span>
                      </span>
                      {j.error && <span className="mt-1 block max-w-[18rem] text-xs text-mist">{j.error}</span>}
                    </td>
                    <td className="px-4 py-3 text-ivory/80">
                      {j.params?.mode === "edit" ? "Edit" : gallery ? "From gallery" : "Generate"}
                      {gallery && <span className="block text-xs text-mist">{gallery.title}</span>}
                    </td>
                    <td className="max-w-[22rem] px-4 py-3 text-ivory/70">
                      <span className="line-clamp-2">{j.params?.prompt ?? "—"}</span>
                      {j.creation_id && (
                        <Link href={`${base}/creations/${j.creation_id}`} className="mt-1 inline-block text-xs text-ivory underline decoration-[var(--u-accent)] underline-offset-4">
                          View result
                        </Link>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-ivory/60">{formatDateTime(j.created_at)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-ivory/70">
                      {j.status === "failed" ? "0 · refunded" : j.status === "succeeded" ? `−${j.cost}` : `${j.cost} reserved`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-[var(--radius-soft)] border border-dashed border-line-strong p-12 text-center">
          <p className="font-display text-3xl font-light text-ivory">No history yet.</p>
          <p className="mt-2 text-sm text-ivory/60">Your {u.name.toLowerCase()} generations and edits will be recorded here.</p>
        </div>
      )}
    </div>
  );
}
