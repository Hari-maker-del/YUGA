import Link from "next/link";
import { SceneMount } from "@/components/universe/SceneMount";
import { Emblem, Wordmark } from "@/components/ui/Emblem";

/** Split-screen auth shell: the universe on one side, the form on the other. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <aside aria-hidden className="relative hidden overflow-hidden lg:block">
        <SceneMount variant="ambient" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-void" />
        <div className="absolute bottom-12 left-12 max-w-sm">
          <p className="eyebrow eyebrow-gold">Imagine · Create · Explore</p>
          <p className="mt-5 font-display text-4xl font-light leading-tight text-ivory">
            One account. Five universes. Infinite possibilities.
          </p>
        </div>
      </aside>
      <main id="main" tabIndex={-1} className="relative flex flex-col px-[var(--gutter)] py-8 outline-none">
        <Link href="/" className="inline-flex items-center gap-3 self-start" aria-label="YUGA — home">
          <Emblem priority className="h-8 w-auto" />
          <Wordmark priority decorative className="h-[13px] w-auto" />
        </Link>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">{children}</div>
        <p className="text-center text-xs text-mist">
          <Link href="/privacy" className="hover:text-ivory">
            Privacy
          </Link>{" "}
          ·{" "}
          <Link href="/terms" className="hover:text-ivory">
            Terms
          </Link>
        </p>
      </main>
    </div>
  );
}
