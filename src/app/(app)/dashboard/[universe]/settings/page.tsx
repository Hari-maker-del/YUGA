import type { Metadata } from "next";
import Link from "next/link";
import { getUniverse } from "@/config/universes";
import { loadUniversePage } from "@/lib/universe-page";
import { workspaceContext } from "@/lib/workspace-props";
import { UniverseSettingsForm } from "@/components/universe-dashboard/UniverseSettingsForm";

type Props = { params: Promise<{ universe: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = getUniverse((await params).universe);
  return { title: u ? `${u.name} settings` : "Settings" };
}

export default async function UniverseSettingsPage({ params }: Props) {
  const { u, supabase } = await loadUniversePage(params, "settings");
  const { settings, projects } = await workspaceContext(supabase, u);
  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow text-[var(--u-accent)]">{u.name} settings</p>
        <h2 className="mt-2 font-display text-4xl font-light text-ivory">Tune this universe to how you work.</h2>
        <p className="mt-2 max-w-2xl text-sm text-ivory/60">
          These defaults apply only inside {u.name}. Account, credits and plan are shared across every universe —{" "}
          <Link href="/account" className="text-ivory underline decoration-[var(--u-accent)] underline-offset-4">
            manage your account
          </Link>
          .
        </p>
      </div>
      <UniverseSettingsForm universe={u.slug} projects={projects} initial={settings} />
    </div>
  );
}
