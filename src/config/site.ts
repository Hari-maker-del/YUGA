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
    "YUGA is a premium digital creative agency transforming ambitious ideas into extraordinary websites, e-commerce, digital products and brand experiences.",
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
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Our Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const legalNav: NavItem[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
];

export function absoluteUrl(path = "/") {
  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}
