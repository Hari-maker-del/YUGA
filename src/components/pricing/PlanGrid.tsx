import { Check } from "lucide-react";
import { plans } from "@/config/plans";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

/** Plan cards. Paid plans are not purchasable until payments are live. */
export function PlanGrid({ compact = false }: { compact?: boolean }) {
  return (
    <ul className="grid gap-px overflow-hidden rounded-[var(--radius-soft)] border border-line bg-line md:grid-cols-2 xl:grid-cols-4">
      {plans.map((p) => (
        <li key={p.code} className={cn("relative flex flex-col bg-ink-900 p-8", p.highlight && "bg-ink-800")}>
          {p.highlight && <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-gold" />}
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-display text-4xl font-light text-ivory">{p.name}</h3>
            {!p.available && (
              <span className="rounded-full border border-line-strong px-3 py-1 font-sans text-[10px] uppercase tracking-[0.2em] text-mist">
                Coming soon
              </span>
            )}
          </div>
          <p className="mt-3 text-sm text-ivory/60">{p.audience}</p>
          <p className="mt-8 font-display text-2xl text-gold">{p.available ? "Free" : "Pricing at launch"}</p>
          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-mist">{p.allowance}</p>
          {!compact && (
            <ul className="mt-8 space-y-3 border-t border-line pt-6">
              {p.features.map((f) => (
                <li key={f} className="flex gap-3 text-sm text-ivory/75">
                  <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.5} />
                  {f}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-auto pt-8">
            {p.available ? (
              <ButtonLink href="/signup" icon magnetic={false} className="w-full">
                Start free
              </ButtonLink>
            ) : (
              <ButtonLink href="/contact?type=Other" variant="outline" magnetic={false} className="w-full">
                Notify me
              </ButtonLink>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
