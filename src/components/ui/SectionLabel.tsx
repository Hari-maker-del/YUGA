import { cn } from "@/lib/cn";

/** Editorial section marker: index, hairline, label. */
export function SectionLabel({
  index,
  label,
  className,
}: {
  index?: string;
  label: string;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-4", className)}>
      {index && <span className="eyebrow eyebrow-gold tabular-nums">{index}</span>}
      <span className="h-px w-10 bg-gold/40" aria-hidden />
      <span className="eyebrow">{label}</span>
    </div>
  );
}

export function ConceptBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-line-strong bg-void/60 px-3 py-1 font-sans text-[10px] uppercase tracking-[0.24em] text-silver backdrop-blur",
        className,
      )}
      title="A self-initiated concept demonstration — not client work."
    >
      <span className="h-1 w-1 rounded-full bg-gold" aria-hidden />
      Concept
    </span>
  );
}
