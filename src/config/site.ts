import type { NavItem } from "@/types";

function cleanUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim().replace(/\/+$/, "");
  return /^https?:\/\//.test(trimmed) ? trimmed : undefined;
}

/**
 * Central, configurable site metadata. Nothing here invents a domain,
 * address or social profile — everything external comes from env vars.
 */
export const siteConfig = {
  name: "YUGA",
  tagline: "The Universe of Design",
  title: "YUGA — The Universe of Design",
  description:
    "YUGA is an AI-powered creative ecosystem: five connected universes for Fashion, Architecture, Accessories, Interior and Digital creation — one account, one library, one creative intelligence.",
  url:
    cleanUrl(process.env.NEXT_PUBLIC_SITE_URL) ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || undefined,
  locale: "en",
} as const;

export const socialLinks: { label: string; href: string }[] = [
  { label: "Instagram", href: cleanUrl(process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM) },
  { label: "LinkedIn", href: cleanUrl(process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN) },
  { label: "Behance", href: cleanUrl(process.env.NEXT_PUBLIC_SOCIAL_BEHANCE) },
  { label: "Dribbble", href: cleanUrl(process.env.NEXT_PUBLIC_SOCIAL_DRIBBBLE) },
].filter((l): l is { label: string; href: string } => Boolean(l.href));

export const mainNav: NavItem[] = [
  { label: "Universes", href: "/universes" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Showcase", href: "/showcase" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
];

export const appNav: NavItem[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Studio", href: "/studio" },
  { label: "Library", href: "/library" },
  { label: "Account", href: "/account" },
];

export const supportNav: NavItem[] = [
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

export const legalNav: NavItem[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
];

export function absoluteUrl(path = "/") {
  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}
