import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app/AppShell";
import { getCurrentUser } from "@/lib/supabase/server";
import { getAccountSummary } from "@/lib/data";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Every platform page re-verifies the session on the server. */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) redirect("/login");
  const summary = await getAccountSummary(supabase, user.id);
  const name =
    summary.displayName || (user.user_metadata?.name as string | undefined) || user.email?.split("@")[0] || "Creator";
  return (
    <AppShell user={{ name, email: user.email ?? "" }} balance={summary.balance}>
      {children}
    </AppShell>
  );
}
