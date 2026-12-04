import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/server";
import { getCreation, listProjects } from "@/lib/data";
import { CreationDetail } from "@/components/app/CreationDetail";

export const metadata: Metadata = { title: "Creation" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function CreationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) redirect(`/login?next=/library/${id}`);
  const [c, projects] = await Promise.all([getCreation(supabase, id), listProjects(supabase)]);
  if (!c) notFound(); // RLS: other users' creations are indistinguishable from missing ones
  return <CreationDetail c={c} projects={projects} backHref="/library" backLabel="Library" />;
}
