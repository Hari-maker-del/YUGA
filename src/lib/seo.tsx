import type { Metadata } from "next";
import { absoluteUrl, siteConfig, socialLinks } from "@/config/site";
import { services } from "@/config/services";
import { universes } from "@/config/universes";

/** Builds per-page metadata with canonical URL and Open Graph. */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: `${title} — ${siteConfig.name}`, description, url: path, type: "website" },
    twitter: { card: "summary_large_image", title: `${title} — ${siteConfig.name}`, description },
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    slogan: siteConfig.tagline,
    description: siteConfig.description,
    url: siteConfig.url,
    logo: absoluteUrl("/brand/yuga-mark.png"),
    ...(siteConfig.contactEmail ? { email: siteConfig.contactEmail } : {}),
    ...(socialLinks.length ? { sameAs: socialLinks.map((s) => s.href) } : {}),
    knowsAbout: services.map((s) => s.name),
  };
}

export function servicesJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: services.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Service",
        name: s.name,
        description: s.summary,
        provider: { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
        url: absoluteUrl(`/services#${s.slug}`),
      },
    })),
  };
}

export function universesJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "The five YUGA universes",
    itemListElement: universes.map((u, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${u.name} Universe`,
      description: u.summary,
      url: absoluteUrl(`/universes/${u.slug}`),
    })),
  };
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output with "<" escaped cannot break out of the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
