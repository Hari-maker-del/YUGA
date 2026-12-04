import type { ReactNode } from "react";
import { SectionLabel } from "./SectionLabel";

export function LegalPage({
  label,
  title,
  updated,
  children,
}: {
  label: string;
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <article className="pb-[var(--section-y)] pt-[calc(var(--nav-h)+5rem)]">
      <div className="container-yuga">
        <SectionLabel label={label} />
        <h1 className="mt-10 font-display text-display-lg font-light text-ivory">{title}</h1>
        <p className="mt-6 text-sm text-mist">Last updated: {updated}</p>
        <div className="mt-16 max-w-3xl space-y-10 text-[16px] leading-relaxed text-ivory/75 [&_h2]:mb-4 [&_h2]:font-display [&_h2]:text-3xl [&_h2]:font-light [&_h2]:text-ivory [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">
          {children}
        </div>
      </div>
    </article>
  );
}
