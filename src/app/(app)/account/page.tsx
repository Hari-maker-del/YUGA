import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/server";
import { getAccountSummary, listNotifications, listTransactions } from "@/lib/data";
import { formatDateTime } from "@/lib/format";
import { plans } from "@/config/plans";
import { MarkReadButton, ProfileForm } from "@/components/app/AccountForms";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Account" };

function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id ?? title}-h`} className="scroll-mt-24 border-t border-line py-10 md:grid md:grid-cols-12 md:gap-10">
      <h2 id={`${id ?? title}-h`} className="eyebrow md:col-span-3">
        {title}
      </h2>
      <div className="mt-6 md:col-span-9 md:mt-0">{children}</div>
    </section>
  );
}

export default async function AccountPage() {
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) redirect("/login?next=/account");
  const [summary, transactions, notifications] = await Promise.all([
    getAccountSummary(supabase, user.id),
    listTransactions(supabase, 30),
    listNotifications(supabase, 20),
  ]);
  const plan = plans.find((p) => p.code === summary.plan) ?? plans[0];
  const name = summary.displayName || (user.user_metadata?.name as string | undefined) || "";

  return (
    <div className="mx-auto max-w-[1100px]">
      <p className="eyebrow eyebrow-gold">Account</p>
      <h1 className="mt-3 font-display text-5xl font-light text-ivory">Settings</h1>

      <div className="mt-10">
        <Section title="Profile">
          <ProfileForm name={name} />
          <dl className="mt-8 grid gap-6 text-sm sm:grid-cols-2">
            <div>
              <dt className="eyebrow">Email</dt>
              <dd className="mt-2 text-ivory">{user.email}</dd>
              <dd className="mt-1 text-xs text-mist">{user.email_confirmed_at ? "Verified" : "Not yet verified — check your inbox"}</dd>
            </div>
            <div>
              <dt className="eyebrow">Member since</dt>
              <dd className="mt-2 text-ivory">{formatDateTime(user.created_at)}</dd>
            </div>
          </dl>
        </Section>

        <Section title="Security">
          <p className="text-sm text-ivory/70">Change the password you use to sign in.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/reset-password" className="rounded-full border border-line-strong px-4 py-2 text-xs uppercase tracking-[0.18em] text-ivory hover:border-gold hover:text-gold">
              Change password
            </Link>
            <form action="/auth/signout" method="post">
              <button type="submit" className="rounded-full border border-line-strong px-4 py-2 text-xs uppercase tracking-[0.18em] text-ivory/70 hover:text-ivory">
                Sign out
              </button>
            </form>
          </div>
        </Section>

        <Section id="plan" title="Membership">
          <p className="font-display text-3xl text-ivory">{plan.name}</p>
          <p className="mt-2 text-sm text-ivory/60">
            {plan.audience} Paid plans are not available yet — payments are not enabled, so nothing will ever be charged
            without a checkout you complete.
          </p>
          <Link href="/pricing" className="mt-4 inline-block text-sm text-ivory underline decoration-gold/50 underline-offset-4">
            View plans
          </Link>
        </Section>

        <Section id="credits" title="Credits">
          <p className="font-display text-5xl tabular-nums text-ivory">{summary.balance ?? "—"}</p>
          <p className="mt-2 text-sm text-ivory/60">
            Credits are reserved when a generation starts and refunded automatically if it fails. Every movement is listed
            below.
          </p>
          {transactions.length ? (
            <table className="mt-8 w-full text-left text-sm">
              <caption className="sr-only">Credit transactions</caption>
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-[0.16em] text-mist">
                  <th scope="col" className="py-3 font-normal">
                    Date
                  </th>
                  <th scope="col" className="py-3 font-normal">
                    Description
                  </th>
                  <th scope="col" className="py-3 text-right font-normal">
                    Credits
                  </th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t.id} className="border-b border-line/60">
                    <td className="py-3 pr-4 text-ivory/60">{formatDateTime(t.created_at)}</td>
                    <td className="py-3 pr-4 text-ivory/85">{t.reason === "welcome_credits" ? "Welcome credits" : t.reason}</td>
                    <td className={cn("py-3 text-right tabular-nums", t.amount >= 0 ? "text-gold" : "text-ivory/70")}>
                      {t.amount > 0 ? `+${t.amount}` : t.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="mt-6 text-sm text-ivory/60">No credit activity yet.</p>
          )}
        </Section>

        <Section id="notifications" title="Notifications">
          {notifications.length ? (
            <>
              <div className="flex justify-end">
                <MarkReadButton />
              </div>
              <ul className="mt-3 divide-y divide-line border-y border-line">
                {notifications.map((n) => (
                  <li key={n.id} className="py-4 text-sm">
                    <p className={n.read_at ? "text-ivory/60" : "text-ivory"}>{n.title}</p>
                    {n.body && <p className="mt-1 text-xs text-mist">{n.body}</p>}
                    <p className="mt-1 text-xs text-mist">{formatDateTime(n.created_at)}</p>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-sm text-ivory/60">No notifications yet.</p>
          )}
        </Section>

        <Section title="Support">
          <p className="text-sm text-ivory/70">
            Questions about your account, credits or creations?{" "}
            <Link href="/faq" className="text-ivory underline decoration-gold/50 underline-offset-4">
              Read the FAQ
            </Link>{" "}
            or{" "}
            <Link href="/contact" className="text-ivory underline decoration-gold/50 underline-offset-4">
              contact us
            </Link>
            .
          </p>
        </Section>
      </div>
    </div>
  );
}
