import { pillars } from "@/config/content";
import { Reveal, TextReveal } from "@/components/ui/Reveal";

/** G. Why YUGA — a minimal editorial index, ruled like a monograph. */
export function WhyYuga() {
  return (
    <section aria-labelledby="why-title" className="relative overflow-hidden bg-ivory text-void section-y">
      <div className="container-yuga">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-8">
            <div className="flex items-center gap-4">
              <span className="font-sans text-[11px] uppercase tracking-[0.32em] text-[#7a6136]">06</span>
              <span className="h-px w-10 bg-void/30" aria-hidden />
              <span className="font-sans text-[11px] uppercase tracking-[0.32em] text-void/60">Why YUGA</span>
            </div>
            <TextReveal
              id="why-title"
              as="h2"
              text={"Designed With Purpose.\nBuilt With Precision."}
              className="mt-8 font-display text-display-lg font-light"
            />
          </div>
        </div>

        <ol className="mt-20 grid border-t border-void/15 md:grid-cols-2 lg:grid-cols-3">
          {pillars.map((p, i) => (
            <Reveal
              as="li"
              key={p.title}
              delay={(i % 3) * 0.08}
              className="group border-b border-void/15 py-10 md:px-8 md:[&:nth-child(odd)]:border-r lg:[&:nth-child(odd)]:border-r-0 lg:[&:not(:nth-child(3n))]:border-r"
            >
              <span className="font-sans text-[11px] tabular-nums tracking-[0.2em] text-void/50">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-6 font-display text-3xl leading-tight">{p.title}</h3>
              <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-void/65">{p.body}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
