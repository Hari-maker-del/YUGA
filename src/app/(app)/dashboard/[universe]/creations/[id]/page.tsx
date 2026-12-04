import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadUniversePage, UUID_RE } from "@/lib/universe-page";
import { getCreation, listProjects } from "@/lib/data";
import { CreationDetail } from "@/components/app/CreationDetail";

export const metadata: Metadata = { title: "Creation" };

export default async function UniverseCreationPage({ params }: { params: Promise<{ universe: string; id: string }> }) {
  const p = await params;
  if (!UUID_RE.test(p.id)) notFound();
  const { u, supabase } = await loadUniversePage(Promise.resolve({ universe: p.universe }), `creations/${p.id}`);
  const [c, projects] = await Promise.all([getCreation(supabase, p.id), listProjects(supabase)]);
  if (!c || c.universe !== u.slug) notFound();
  return <CreationDetail c={c} projects={projects} backHref={`/dashboard/${u.slug}/creations`} backLabel="My creations" />;
}
