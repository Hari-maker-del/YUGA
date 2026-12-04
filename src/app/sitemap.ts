import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/site";
import { projects } from "@/config/projects";
import { universes } from "@/config/universes";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = ["/", "/universes", "/how-it-works", "/showcase", "/pricing", "/about", "/faq", "/contact", "/privacy", "/terms", "/signup"];
  return [
    ...pages.map((p) => ({
      url: absoluteUrl(p),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: p === "/" ? 1 : p === "/privacy" || p === "/terms" ? 0.3 : 0.8,
    })),
    ...universes.map((u) => ({
      url: absoluteUrl(`/universes/${u.slug}`),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    ...projects.map((p) => ({
      url: absoluteUrl(`/showcase/${p.slug}`),
      lastModified: now,
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
  ];
}
