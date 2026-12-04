"use client";

import Link from "next/link";
import { RefreshCw } from "lucide-react";

/** Platform error boundary — e.g. the account service was briefly unreachable. */
export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  // Production strips server error messages, so this copy covers both cases honestly.
  const unavailable = !error.digest || /account service|account data/i.test(error.message);
  return (
    <div className="mx-auto flex min-h-[60svh] max-w-xl flex-col items-center justify-center text-center">
      <p className="eyebrow eyebrow-gold">{unavailable ? "Connection interrupted" : "Something went wrong"}</p>
      <h1 className="mt-5 font-display text-4xl font-light text-ivory">
        {unavailable ? "We couldn't reach your account just now." : "This page couldn't be loaded."}
      </h1>
      <p className="mt-4 text-ivory/65">
        {unavailable
          ? "You're still signed in — this is usually a brief network hiccup. Your work is safe."
          : "This is usually a brief connection hiccup — you're still signed in and your work is safe. If it keeps happening, contact us."}
      </p>
      <div className="mt-8 flex gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-full bg-ivory px-5 py-3 text-[11px] uppercase tracking-[0.2em] text-void hover:bg-gold"
        >
          <RefreshCw aria-hidden className="h-4 w-4" /> Try again
        </button>
        <Link href="/dashboard" className="rounded-full border border-line-strong px-5 py-3 text-[11px] uppercase tracking-[0.2em] text-ivory">
          YUGA home
        </Link>
      </div>
    </div>
  );
}
