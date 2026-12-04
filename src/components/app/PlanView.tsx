import type { ProductPlan } from "@/lib/generation-schema";
import { cn } from "@/lib/cn";

function List({ title, items }: { title: string; items: string[] }) {
  if (!items?.length) return null;
  return (
    <section>
      <h3 className="eyebrow eyebrow-gold">{title}</h3>
      <ul className="mt-4 space-y-2">
        {items.map((it, i) => (
          <li key={i} className="flex gap-3 text-sm leading-relaxed text-ivory/80">
            <span aria-hidden className="mt-[0.65em] h-px w-3 shrink-0 bg-gold/60" />
            {it}
          </li>
        ))}
      </ul>
    </section>
  );
}

const priorityLabel = { must: "Must have", should: "Should have", could: "Could have" } as const;

/** Readable rendering of a Digital Universe product plan. */
export function PlanView({ plan, className }: { plan: ProductPlan; className?: string }) {
  return (
    <article className={cn("space-y-12", className)}>
      <header>
        <p className="eyebrow">Product plan</p>
        <h2 className="mt-3 font-display text-4xl font-light leading-tight text-ivory">{plan.title}</h2>
        <p className="mt-4 max-w-3xl text-ivory/75">{plan.summary}</p>
        {plan.audience && <p className="mt-3 text-sm text-mist">Audience: {plan.audience}</p>}
      </header>

      <div className="grid gap-10 md:grid-cols-2">
        <List title="Functional requirements" items={plan.requirements.functional} />
        <List title="Quality requirements" items={plan.requirements.nonFunctional} />
      </div>

      {plan.features.length > 0 && (
        <section>
          <h3 className="eyebrow eyebrow-gold">Features</h3>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {plan.features.map((f, i) => (
              <li key={i} className="grid gap-2 py-4 md:grid-cols-12">
                <p className="font-display text-xl text-ivory md:col-span-4">{f.name}</p>
                <p className="text-sm text-ivory/70 md:col-span-6">{f.description}</p>
                <p className="text-xs uppercase tracking-[0.18em] text-mist md:col-span-2 md:text-right">
                  {priorityLabel[f.priority]}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {plan.screens.length > 0 && (
        <section>
          <h3 className="eyebrow eyebrow-gold">Screens</h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {plan.screens.map((s, i) => (
              <li key={i} className="rounded-[var(--radius-soft)] border border-line p-4">
                <p className="text-sm text-ivory">{s.name}</p>
                <p className="mt-1 text-xs leading-relaxed text-mist">{s.purpose}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <List title="User journeys" items={plan.userJourneys} />

      {plan.dataModel.length > 0 && (
        <section>
          <h3 className="eyebrow eyebrow-gold">Data model</h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {plan.dataModel.map((e, i) => (
              <li key={i} className="rounded-[var(--radius-soft)] border border-line p-4">
                <p className="font-mono text-sm text-ivory">{e.entity}</p>
                <p className="mt-2 font-mono text-xs leading-relaxed text-mist">{e.fields.join(", ")}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {plan.techStack.length > 0 && (
        <section>
          <h3 className="eyebrow eyebrow-gold">Recommended stack</h3>
          <dl className="mt-4 divide-y divide-line border-y border-line">
            {plan.techStack.map((t, i) => (
              <div key={i} className="grid gap-1 py-3 md:grid-cols-12">
                <dt className="text-xs uppercase tracking-[0.18em] text-mist md:col-span-3">{t.layer}</dt>
                <dd className="text-sm text-ivory md:col-span-3">{t.choice}</dd>
                <dd className="text-sm text-ivory/60 md:col-span-6">{t.reason}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <div className="grid gap-10 md:grid-cols-2">
        <List title="Integrations" items={plan.integrations} />
        <List title="Testing" items={plan.testing} />
        <List title="Launch checklist" items={plan.launch} />
        <List title="Risks" items={plan.risks} />
      </div>
      <List title="Open questions" items={plan.openQuestions} />

      <p className="rounded-[var(--radius-soft)] border border-line p-4 text-xs leading-relaxed text-mist">
        This plan is an AI-generated starting point, not a quotation or a built product. Code generation and deployment
        are on YUGA&apos;s roadmap; YUGA Studio can build it with you today.
      </p>
    </article>
  );
}
