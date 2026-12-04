"use client";

import Link from "next/link";
import { RefreshCw } from "lucide-react";

/**
 * Root error boundary. Catches failures in nested layouts too — e.g. the
 * platform layout when the account service is briefly unreachable.
 */
export default function RootError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const account = /account service|account data/i.test(error.message);
  return (
    <main id="main" className="mx-auto flex min-h-svh max-w-xl flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow eyebrow-gold">{account ? "Connection interrupted" : "Something went wrong"}</p>
      <h1 className="mt-5 font-display text-4xl font-light text-ivory">
        {account ? "We couldn't reach your account just now." : "This page couldn't be loaded."}
      </h1>
      <p className="mt-4 text-ivory/65">
        {account
          ? "You're still signed in — this is usually a brief network hiccup. Your work is safe."
          : "This is usually a brief connection hiccup. Please try again."}
      </p>
      <div className="mt-8 flex gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-full bg-ivory px-5 py-3 text-[11px] uppercase tracking-[0.2em] text-void hover:bg-gold"
        >
          <RefreshCw aria-hidden className="h-4 w-4" /> Try again
        </button>
        <Link href="/" className="rounded-full border border-line-strong px-5 py-3 text-[11px] uppercase tracking-[0.2em] text-ivory">
          YUGA home
        </Link>
      </div>
    </main>
  );
}
