"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { mainNav } from "@/config/site";
import { cn } from "@/lib/cn";
import { ease } from "@/lib/motion";
import { Emblem, Wordmark } from "@/components/ui/Emblem";
import { ButtonLink } from "@/components/ui/Button";
import { useSignedIn } from "@/hooks/useSignedIn";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const signedIn = useSignedIn();

  // Close the mobile menu on route change (render-time state adjustment).
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-700",
        scrolled || open ? "glass-nav border-b border-line" : "border-b border-transparent",
      )}
    >
      <nav aria-label="Primary" className="container-yuga flex h-[var(--nav-h)] items-center justify-between gap-6">
        <Link href="/" className="group flex items-center gap-3" aria-label="YUGA — home">
          <Emblem priority className="h-8 w-auto transition-[filter] duration-700 group-hover:[filter:drop-shadow(0_0_10px_rgb(214_183_122/0.55))]" />
          <Wordmark priority decorative className="h-[13px] w-auto" />
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {mainNav.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative px-4 py-2 font-sans text-[11px] uppercase tracking-[0.26em] transition-colors duration-500",
                    active ? "text-ivory" : "text-ivory/60 hover:text-ivory",
                  )}
                >
                  {item.label}
                  <span
                    aria-hidden
                    className={cn(
                      "absolute inset-x-4 -bottom-0.5 h-px origin-left bg-gold transition-transform duration-700 ease-[var(--ease-cinematic)]",
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                    )}
                  />
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-3">
          <div className="hidden sm:block">
            {signedIn ? (
              <ButtonLink href="/dashboard" variant="outline" icon>
                Dashboard
              </ButtonLink>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-3 py-2 font-sans text-[11px] uppercase tracking-[0.24em] text-ivory/70 transition-colors hover:text-ivory"
                >
                  Sign in
                </Link>
                <ButtonLink href="/signup" variant="outline" icon>
                  Enter YUGA
                </ButtonLink>
              </div>
            )}
          </div>
          <button
            ref={toggleRef}
            type="button"
            className="relative flex h-11 w-11 items-center justify-center lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span
              aria-hidden
              className={cn(
                "absolute h-px w-6 bg-ivory transition-transform duration-500",
                open ? "rotate-45" : "-translate-y-[4px]",
              )}
            />
            <span
              aria-hidden
              className={cn(
                "absolute h-px w-6 bg-ivory transition-transform duration-500",
                open ? "-rotate-45" : "translate-y-[4px]",
              )}
            />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-x-0 bottom-0 top-[var(--nav-h)] overflow-y-auto bg-void lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: ease.cinematic }}
          >
            <div className="container-yuga flex min-h-full flex-col justify-between pb-10 pt-8">
              <ul className="flex flex-col">
                {mainNav.map((item, i) => (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: ease.cinematic, delay: 0.05 + i * 0.06 }}
                    className="border-b border-line"
                  >
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={isActive(pathname, item.href) ? "page" : undefined}
                      className="flex items-baseline justify-between py-5"
                    >
                      <span className="font-display text-4xl text-ivory">{item.label}</span>
                      <span className="eyebrow tabular-nums">0{i + 1}</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-10 flex flex-col gap-6">
                {signedIn ? (
                  <ButtonLink href="/dashboard" size="lg" icon magnetic={false} onClick={() => setOpen(false)}>
                    Dashboard
                  </ButtonLink>
                ) : (
                  <>
                    <ButtonLink href="/signup" size="lg" icon magnetic={false} onClick={() => setOpen(false)}>
                      Enter YUGA
                    </ButtonLink>
                    <ButtonLink href="/login" size="lg" variant="outline" magnetic={false} onClick={() => setOpen(false)}>
                      Sign in
                    </ButtonLink>
                  </>
                )}
                <p className="eyebrow text-center">The Universe of Design</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
