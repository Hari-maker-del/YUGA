import Link from "next/link";
import { legalNav, mainNav, siteConfig, socialLinks, supportNav } from "@/config/site";
import { universes } from "@/config/universes";
import { Emblem, Wordmark } from "@/components/ui/Emblem";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative border-t border-line bg-ink-900">
      <div className="container-yuga grid gap-16 py-20 md:grid-cols-12 md:py-24">
        <div className="md:col-span-5">
          <Link href="/" className="inline-flex items-center gap-3" aria-label="YUGA — home">
            <Emblem className="h-10 w-auto" />
            <Wordmark decorative className="h-[18px] w-auto" />
          </Link>
          <p className="eyebrow mt-5">{siteConfig.tagline}</p>
          <p className="mt-8 max-w-sm font-display text-2xl leading-snug text-ivory/80">
            Imagine. Create. Explore. Five universes, one creative intelligence.
          </p>
          {siteConfig.contactEmail ? (
            <a
              href={`mailto:${siteConfig.contactEmail}`}
              className="mt-8 inline-block border-b border-gold/40 pb-1 text-ivory transition-colors hover:border-gold hover:text-gold"
            >
              {siteConfig.contactEmail}
            </a>
          ) : (
            <Link
              href="/contact"
              className="mt-8 inline-block border-b border-gold/40 pb-1 text-ivory transition-colors hover:border-gold hover:text-gold"
            >
              Send us an enquiry
            </Link>
          )}
        </div>

        <nav aria-label="Footer" className="md:col-span-2">
          <h2 className="eyebrow mb-6">Navigate</h2>
          <ul className="space-y-3">
            {[...mainNav, ...supportNav].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-sm text-ivory/70 transition-colors hover:text-gold">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <h2 className="eyebrow mb-6">Universes</h2>
          <ul className="space-y-3">
            {universes.map((u) => (
              <li key={u.slug}>
                <Link href={`/universes/${u.slug}`} className="text-sm text-ivory/70 transition-colors hover:text-gold">
                  {u.name} <span className="text-mist">— {u.motto.replace("The art of ", "")}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <h2 className="eyebrow mb-6">Follow</h2>
          {socialLinks.length > 0 ? (
            <ul className="space-y-3">
              {socialLinks.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-ivory/70 transition-colors hover:text-gold"
                  >
                    {s.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-mist">Social channels coming soon.</p>
          )}
        </div>
      </div>

      <div className="container-yuga flex flex-col gap-4 border-t border-line py-8 text-xs text-mist sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {year} {siteConfig.name}. All rights reserved.
        </p>
        <ul className="flex gap-6">
          {legalNav.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="transition-colors hover:text-ivory">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
