import type { Project } from "@/types";
import { cn } from "@/lib/cn";

/**
 * Art-directed, code-rendered previews for concept projects. They are crisp
 * at any resolution, weigh nothing, and are honest: abstract compositions of
 * the concept, not fake screenshots of shipped client work.
 * Replace with real screenshots (next/image, AVIF/WebP) for client projects.
 */
export function ProjectVisual({ project, className }: { project: Project; className?: string }) {
  const [bg, accent, light] = project.palette;
  return (
    <div
      role="img"
      aria-label={`Concept preview of ${project.name}, a ${project.industry.toLowerCase()} experience`}
      className={cn("relative isolate overflow-hidden [container-type:inline-size]", className)}
      style={{ background: bg }}
    >
      <div className="absolute inset-0 transition-transform duration-[1400ms] ease-[var(--ease-cinematic)] group-hover:scale-[1.035]">
        {/* Browser chrome */}
        <div className="absolute inset-x-[6%] top-[7%] flex items-center gap-1.5 opacity-50">
          <span className="h-1 w-1 rounded-full" style={{ background: light }} />
          <span className="h-1 w-1 rounded-full" style={{ background: light }} />
          <span className="h-1 w-1 rounded-full" style={{ background: light }} />
          <span className="ml-3 h-px flex-1" style={{ background: `${light}33` }} />
        </div>
        <Variant project={project} bg={bg} accent={accent} light={light} />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
    </div>
  );
}

type V = { project: Project; bg: string; accent: string; light: string };

function Variant({ project, accent, light }: V) {
  switch (project.visual) {
    case "furniture":
      return (
        <>
          <div className="absolute left-[8%] top-[18%] font-display text-[clamp(1.4rem,4.4cqw,2.6rem)] leading-none" style={{ color: light }}>
            Maison<br />
            <span className="italic" style={{ color: accent }}>Forma</span>
          </div>
          <div className="absolute left-[8%] top-[52%] space-y-1.5">
            <div className="h-px w-16" style={{ background: `${light}55` }} />
            <div className="h-px w-10" style={{ background: `${light}33` }} />
          </div>
          <div
            className="absolute bottom-0 right-[9%] h-[72%] w-[42%] rounded-t-full"
            style={{ background: `linear-gradient(180deg, ${accent}40, ${accent}10)` }}
          />
          <div className="absolute bottom-[14%] right-[14%] h-[15%] w-[32%] rounded-[30%_30%_6px_6px]" style={{ background: accent }} />
          <div className="absolute bottom-[10%] right-[16%] h-[5%] w-[28%] rounded-sm" style={{ background: `${accent}cc` }} />
          <div className="absolute bottom-[29%] right-[13%] h-[10%] w-[10%] rounded-[40%]" style={{ background: light, opacity: 0.85 }} />
        </>
      );
    case "supermarket":
      return (
        <>
          <div className="absolute left-[8%] top-[17%] flex w-[84%] items-center justify-between">
            <span className="font-display text-[clamp(1rem,3cqw,1.6rem)]" style={{ color: light }}>Verde</span>
            <span className="h-4 w-20 rounded-full" style={{ background: `${light}18` }} />
          </div>
          <div className="absolute inset-x-[8%] bottom-[9%] top-[32%] grid grid-cols-3 gap-[3%]">
            {[0.9, 0.7, 0.8, 0.6, 1, 0.75].map((o, i) => (
              <div key={i} className="relative rounded-md" style={{ background: `${light}0f` }}>
                <div
                  className="absolute left-1/2 top-[38%] aspect-square w-[42%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{ background: i % 2 ? accent : `${accent}aa`, opacity: o }}
                />
                <div className="absolute bottom-[14%] left-[12%] h-[3px] w-[46%] rounded" style={{ background: `${light}55` }} />
                <div className="absolute bottom-[14%] right-[12%] h-[3px] w-[14%] rounded" style={{ background: accent }} />
              </div>
            ))}
          </div>
        </>
      );
    case "fashion":
      return (
        <>
          <div className="absolute bottom-0 left-[8%] top-[16%] w-[40%] overflow-hidden" style={{ background: `${accent}22` }}>
            <div className="absolute left-1/2 top-[18%] h-[13%] w-[22%] -translate-x-1/2 rounded-full" style={{ background: accent }} />
            <div
              className="absolute bottom-0 left-1/2 h-[66%] w-[62%] -translate-x-1/2"
              style={{ background: `linear-gradient(180deg, ${accent}, ${accent}55)`, clipPath: "polygon(30% 0, 70% 0, 100% 100%, 0 100%)" }}
            />
          </div>
          <div className="absolute right-[8%] top-[18%] text-right">
            <div className="font-display text-[clamp(1.6rem,6cqw,3.4rem)] italic leading-none" style={{ color: light }}>
              Noir
            </div>
            <div className="mt-2 text-[9px] uppercase tracking-[0.3em]" style={{ color: `${light}99` }}>Atelier · AW</div>
          </div>
          <div className="absolute bottom-[12%] right-[8%] w-[38%] space-y-2">
            <div className="h-px" style={{ background: `${light}44` }} />
            <div className="h-px w-2/3" style={{ background: `${light}33` }} />
            <div className="mt-3 h-6 w-24 rounded-full border" style={{ borderColor: `${light}66` }} />
          </div>
        </>
      );
    case "fitness":
      return (
        <>
          <div className="absolute left-[8%] top-[16%] font-sans text-[clamp(1.8rem,8cqw,4.6rem)] font-semibold uppercase leading-[0.85] tracking-tight" style={{ color: light }}>
            Move<br />
            <span style={{ color: accent }}>Kinetic</span>
          </div>
          <div className="absolute bottom-[12%] left-[8%] right-[8%] space-y-2.5">
            {[78, 54, 92, 66].map((w, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="w-8 text-[8px] tabular-nums" style={{ color: `${light}88` }}>0{i + 6}:00</span>
                <span className="h-[3px] flex-1 rounded-full" style={{ background: `${light}15` }}>
                  <span className="block h-full rounded-full" style={{ width: `${w}%`, background: i === 2 ? accent : `${light}66` }} />
                </span>
              </div>
            ))}
          </div>
        </>
      );
    case "dashboard":
      return (
        <>
          <div className="absolute bottom-[8%] left-[6%] top-[16%] w-[14%] space-y-2 border-r pr-2" style={{ borderColor: `${light}15` }}>
            {[1, 0.4, 0.4, 0.4, 0.4].map((o, i) => (
              <div key={i} className="h-1.5 rounded" style={{ background: i === 0 ? accent : light, opacity: o * 0.6 }} />
            ))}
          </div>
          <div className="absolute left-[24%] right-[6%] top-[16%] grid grid-cols-3 gap-2">
            {["Revenue", "Orders", "Stock"].map((k, i) => (
              <div key={k} className="rounded-md p-2" style={{ background: `${light}0c` }}>
                <div className="text-[7px] uppercase tracking-[0.2em]" style={{ color: `${light}77` }}>{k}</div>
                <div className="mt-1 h-2 w-3/4 rounded" style={{ background: i === 0 ? accent : `${light}55` }} />
              </div>
            ))}
          </div>
          <svg viewBox="0 0 200 80" preserveAspectRatio="none" className="absolute bottom-[10%] left-[24%] right-[6%] h-[42%] w-[70%]">
            <path d="M0 62 C 25 58, 35 40, 60 44 S 100 20, 125 28 S 170 8, 200 12" fill="none" stroke={accent} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <path d="M0 62 C 25 58, 35 40, 60 44 S 100 20, 125 28 S 170 8, 200 12 V80 H0Z" fill={accent} opacity="0.08" />
            {[0, 1, 2, 3].map((i) => (
              <line key={i} x1="0" x2="200" y1={20 * i + 10} y2={20 * i + 10} stroke={light} strokeOpacity="0.07" vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
        </>
      );
    case "landing":
    default:
      return (
        <>
          <div
            className="absolute left-1/2 top-[62%] aspect-square w-[46%] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background: `radial-gradient(circle at 35% 30%, ${light}40, transparent 40%), radial-gradient(circle at 40% 40%, #2a2620, #0a0908 70%)`,
              boxShadow: `0 -10px 80px -10px ${accent}88`,
            }}
          />
          <div
            className="absolute inset-x-0 top-[22%] text-center font-display text-[clamp(1.8rem,8cqw,4.8rem)] tracking-[0.3em]"
            style={{ color: light }}
          >
            AURUM
          </div>
          <div className="absolute bottom-[10%] left-1/2 h-6 w-28 -translate-x-1/2 rounded-full" style={{ background: light }} />
        </>
      );
  }
}
