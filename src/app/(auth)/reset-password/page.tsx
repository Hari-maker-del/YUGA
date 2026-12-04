import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

/** Reached from the recovery email via /auth/callback, which signs the user in. */
export default async function ResetPasswordPage() {
  const { user } = await getCurrentUser();
  if (!user) redirect("/forgot-password");
  return <AuthForm mode="reset" />;
}
