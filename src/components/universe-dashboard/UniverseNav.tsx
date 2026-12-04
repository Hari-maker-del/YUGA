"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Clock,
  FolderOpen,
  Grid3x3,
  Heart,
  Images,
  LayoutDashboard,
  PenTool,
  Settings2,
  Sparkles,
  Telescope,
} from "lucide-react";
import type { UniverseSlug } from "@/config/universes";
import { cn } from "@/lib/cn";

export const universeSections = [
  { key: "", label: "Overview", Icon: LayoutDashboard },
  { key: "gallery", label: "Explore Gallery", Icon: Telescope },
  { key: "categories", label: "Categories", Icon: Grid3x3 },
  { key: "create", label: "AI Create", Icon: Sparkles },
  { key: "editor", label: "Editor", Icon: PenTool },
  { key: "creations", label: "My Creations", Icon: Images },
  { key: "projects", label: "Projects", Icon: FolderOpen },
  { key: "favourites", label: "Favourites", Icon: Heart },
  { key: "history", label: "History", Icon: Clock },
  { key: "settings", label: "Settings", Icon: Settings2 },
] as const;

/** Section navigation for one universe dashboard (sidebar ≥lg, scroll tabs below). */
export function UniverseNav({ universe, name }: { universe: UniverseSlug; name: string }) {
  const pathname = usePathname();
  const base = `/dashboard/${universe}`;
  const isActive = (key: string) =>
    key === "" ? pathname === base : pathname === `${base}/${key}` || pathname.startsWith(`${base}/${key}/`);

  return (
    <nav aria-label={`${name} dashboard`} className="min-w-0 lg:sticky lg:top-24">
      <ul className="-mx-[var(--gutter)] flex gap-1 overflow-x-auto px-[var(--gutter)] pb-2 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0">
        {universeSections.map(({ key, label, Icon }) => {
          const active = isActive(key);
          return (
            <li key={key || "overview"} className="shrink-0">
              <Link
                href={key ? `${base}/${key}` : base}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 whitespace-nowrap rounded-full px-4 py-2 text-sm transition-colors lg:rounded-[var(--radius-soft)] lg:px-3",
                  active
                    ? "bg-[color-mix(in_srgb,var(--u-accent)_16%,transparent)] text-ivory"
                    : "text-ivory/60 hover:bg-ink-800 hover:text-ivory",
                )}
              >
                <Icon aria-hidden className={cn("h-4 w-4", active && "text-[var(--u-accent)]")} strokeWidth={1.5} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
