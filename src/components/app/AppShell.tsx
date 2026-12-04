"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { BookImage, Coins, LayoutDashboard, LogOut, Menu, UserRound, X } from "lucide-react";
import { universes } from "@/config/universes";
import { Emblem, Wordmark } from "@/components/ui/Emblem";
import { UniverseGlyph } from "@/components/universe/UniverseGlyph";
import { cn } from "@/lib/cn";

type ShellProps = {
  children: ReactNode;
  user: { name: string; email: string };
  balance: number | null;
};

const primary = [
  { label: "YUGA Home", href: "/dashboard", Icon: LayoutDashboard },
  { label: "Shared Library", href: "/library", Icon: BookImage },
  { label: "Account", href: "/account", Icon: UserRound },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const active = (href: string) => (href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));
  return (
    <nav aria-label="Platform" className="flex flex-col gap-1">
      {primary.map(({ label, href, Icon }) => (
        <Link
          key={href}
          href={href}
          onClick={onNavigate}
          aria-current={active(href) && pathname === href ? "page" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-[var(--radius-soft)] px-3 py-2.5 text-sm transition-colors",
            active(href) ? "bg-ink-700 text-ivory" : "text-ivory/60 hover:bg-ink-800 hover:text-ivory",
          )}
        >
          <Icon aria-hidden className={cn("h-4 w-4", active(href) && "text-gold")} strokeWidth={1.5} />
          {label}
        </Link>
      ))}
      <p className="eyebrow mt-8 px-3 text-[10px]">Universe dashboards</p>
      <div className="mt-2 flex flex-col gap-1">
        {universes.map((u) => {
          const href = `/dashboard/${u.slug}`;
          return (
            <Link
              key={u.slug}
              href={href}
              onClick={onNavigate}
              aria-current={pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-[var(--radius-soft)] px-3 py-2 text-sm transition-colors",
                pathname === href || pathname.startsWith(`${href}/`) ? "bg-ink-700 text-ivory" : "text-ivory/60 hover:bg-ink-800 hover:text-ivory",
              )}
            >
              <UniverseGlyph slug={u.slug} className="h-5 w-5" />
              {u.name}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/** Creative command centre chrome: sidebar on desktop, drawer on mobile. */
export function AppShell({ children, user, balance }: ShellProps) {
  const [open, setOpen] = useState(false);
  const credits = (
    <Link
      href="/account#credits"
      className="flex items-center gap-2 rounded-full border border-line-strong px-3 py-1.5 text-xs text-ivory/80 transition-colors hover:border-gold hover:text-ivory"
      aria-label={balance === null ? "Credit balance unavailable" : `${balance} credits available`}
    >
      <Coins aria-hidden className="h-3.5 w-3.5 text-gold" strokeWidth={1.5} />
      <span className="tabular-nums">{balance ?? "—"}</span>
      <span className="hidden sm:inline">credits</span>
    </Link>
  );
  const signOut = (
    <form action="/auth/signout" method="post">
      <button
        type="submit"
        className="flex w-full items-center gap-3 rounded-[var(--radius-soft)] px-3 py-2.5 text-sm text-ivory/60 transition-colors hover:bg-ink-800 hover:text-ivory"
      >
        <LogOut aria-hidden className="h-4 w-4" strokeWidth={1.5} />
        Sign out
      </button>
    </form>
  );

  return (
    <div className="min-h-svh bg-void lg:grid lg:grid-cols-[260px_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-svh flex-col border-r border-line bg-ink-900 px-4 py-6 lg:flex">
        <Link href="/dashboard" className="flex items-center gap-3 px-3" aria-label="YUGA dashboard">
          <Emblem priority className="h-8 w-auto" />
          <Wordmark priority decorative className="h-[12px] w-auto" />
        </Link>
        <div className="mt-10 flex-1 overflow-y-auto">
          <NavLinks />
        </div>
        <div className="border-t border-line pt-4">
          <p className="truncate px-3 text-sm text-ivory">{user.name}</p>
          <p className="truncate px-3 text-xs text-mist">{user.email}</p>
          <div className="mt-3">{signOut}</div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        {/* Top bar */}
        <header className="glass-nav sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-line px-[var(--gutter)] lg:px-10">
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="-ml-2 flex h-11 w-11 items-center justify-center text-ivory"
              aria-label="Open navigation"
              aria-expanded={open}
              aria-controls="app-drawer"
            >
              <Menu aria-hidden className="h-5 w-5" strokeWidth={1.5} />
            </button>
            <Link href="/dashboard" aria-label="YUGA dashboard">
              <Emblem className="h-7 w-auto" />
            </Link>
          </div>
          <p className="eyebrow hidden lg:block">YUGA · The Universe of Design</p>
          <div className="flex items-center gap-3">
            {credits}
            <Link
              href="/dashboard"
              className="hidden rounded-full bg-ivory px-4 py-2 text-[11px] uppercase tracking-[0.2em] text-void transition-colors hover:bg-gold sm:inline-flex"
            >
              Universes
            </Link>
          </div>
        </header>

        {/* Mobile drawer */}
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation" id="app-drawer">
            <button type="button" aria-label="Close navigation" className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
            <div className="absolute inset-y-0 left-0 flex w-[min(86vw,320px)] flex-col overflow-y-auto border-r border-line bg-ink-900 p-5">
              <div className="flex items-center justify-between">
                <Wordmark decorative className="h-[12px] w-auto" />
                <button type="button" onClick={() => setOpen(false)} className="flex h-11 w-11 items-center justify-center" aria-label="Close navigation">
                  <X aria-hidden className="h-5 w-5" strokeWidth={1.5} />
                </button>
              </div>
              <div className="mt-6 flex-1">
                <NavLinks onNavigate={() => setOpen(false)} />
              </div>
              <div className="mt-6 border-t border-line pt-4">
                <p className="truncate px-3 text-sm text-ivory">{user.name}</p>
                <p className="truncate px-3 text-xs text-mist">{user.email}</p>
                <div className="mt-3">{signOut}</div>
              </div>
            </div>
          </div>
        )}

        <main id="main" tabIndex={-1} className="flex-1 px-[var(--gutter)] py-10 outline-none lg:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}
