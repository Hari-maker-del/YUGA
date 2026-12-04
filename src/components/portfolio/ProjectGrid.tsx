"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { projectCategories, projects } from "@/config/projects";
import { cn } from "@/lib/cn";
import { ease } from "@/lib/motion";
import { ProjectCard } from "./ProjectCard";

/** Filterable portfolio grid. */
export function ProjectGrid() {
  const [filter, setFilter] = useState<(typeof projectCategories)[number]>("All");
  const reduce = useReducedMotion();
  const visible = filter === "All" ? projects : projects.filter((p) => p.category === filter);

  return (
    <div>
      <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-2">
        {projectCategories.map((c) => {
          const count = c === "All" ? projects.length : projects.filter((p) => p.category === c).length;
          const active = c === filter;
          return (
            <button
              key={c}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(c)}
              className={cn(
                "h-11 rounded-full border px-5 font-sans text-[11px] uppercase tracking-[0.22em] transition-colors duration-500",
                active ? "border-gold bg-gold text-void" : "border-line-strong text-ivory/70 hover:border-ivory hover:text-ivory",
              )}
            >
              {c}
              <span className={cn("ml-2 tabular-nums", active ? "text-void/60" : "text-mist")}>{count}</span>
            </button>
          );
        })}
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? "project" : "projects"}
        {filter === "All" ? "" : ` in ${filter}`}.
      </p>

      <motion.ul layout={!reduce} className="mt-14 grid gap-x-10 gap-y-16 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {visible.map((p, i) => (
            <motion.li
              key={p.slug}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.7, ease: ease.cinematic, delay: reduce ? 0 : i * 0.05 }}
              className={i % 2 === 1 ? "md:mt-24" : undefined}
            >
              <ProjectCard project={p} headingLevel="h2" />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}
