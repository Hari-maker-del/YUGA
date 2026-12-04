import type { Project, ProjectCategory } from "@/types";

/**
 * Portfolio entries. Every project below is a CONCEPT demonstration —
 * a self-initiated exploration, not client work. `isConcept` drives the
 * "Concept" label everywhere a project is shown. When real client work is
 * added, set `isConcept: false` and use real screenshots/outcomes only.
 */
export const projects: Project[] = [
  {
    slug: "maison-forma",
    name: "Maison Forma",
    industry: "Furniture Showroom",
    category: "Websites",
    services: ["Website Development", "Interactive Experiences", "Art Direction"],
    summary:
      "A gallery-like digital showroom where furniture is presented as sculpture — calm, architectural and quietly luxurious.",
    isConcept: true,
    year: "2026",
    palette: ["#1a1712", "#c9b593", "#efe8dc"],
    visual: "furniture",
    objectives: [
      "Translate the hush of a physical showroom into a digital space",
      "Let collections breathe with generous, editorial layouts",
      "Make booking a showroom visit a single, graceful step",
    ],
    designApproach:
      "We borrowed from architectural monographs: arched frames, warm neutrals and serif typography set with gallery spacing. Each collection page reads like a curated room, with materials and dimensions revealed only when the visitor leans in.",
    developmentApproach:
      "A statically generated Next.js site with a headless CMS for collections, responsive AVIF imagery, and a lightweight 3D product viewer that loads on demand so the first paint stays instant.",
    outcome:
      "As a concept, Maison Forma demonstrates how a furniture brand can feel premium online without sacrificing speed — a template for showroom clients who want visits, not just page views.",
    stack: ["Next.js", "Headless CMS", "React Three Fiber", "Vercel"],
  },
  {
    slug: "verde-market",
    name: "Verde Market",
    industry: "Supermarket",
    category: "E-Commerce",
    services: ["E-Commerce Development", "UI/UX Design"],
    summary:
      "A neighbourhood supermarket reimagined online — fresh, fast to browse and built around the weekly shop.",
    isConcept: true,
    year: "2026",
    palette: ["#0f1a12", "#8fb38a", "#f3f1e8"],
    visual: "supermarket",
    objectives: [
      "Make a large catalogue feel simple and quick to navigate",
      "Turn repeat shopping into a two-tap habit",
      "Highlight fresh, local and seasonal produce",
    ],
    designApproach:
      "A clean grid with generous product photography, aisle-based navigation and a persistent basket. Seasonal stories add warmth without slowing down the shopper who already knows what they need.",
    developmentApproach:
      "Server-rendered category pages, instant search, saved lists and a delivery-slot picker, designed to integrate with existing inventory and point-of-sale systems through an API layer.",
    outcome:
      "The concept shows a supermarket experience that respects the shopper's time — the foundation for retail clients moving their weekly customers online.",
    stack: ["Next.js", "Supabase", "Algolia", "Stripe"],
  },
  {
    slug: "atelier-noir",
    name: "Atelier Noir",
    industry: "Fashion & Lifestyle",
    category: "E-Commerce",
    services: ["E-Commerce Development", "Brand Identity", "UI/UX Design"],
    summary:
      "An editorial fashion storefront where lookbooks and shopping live on the same page.",
    isConcept: true,
    year: "2026",
    palette: ["#0c0c0c", "#b9a58a", "#f2efe9"],
    visual: "fashion",
    objectives: [
      "Blend campaign storytelling with a frictionless store",
      "Elevate a boutique to a recognisable lifestyle brand",
      "Design a checkout as refined as the collection",
    ],
    designApproach:
      "Magazine-inspired spreads with oversized serif headlines and asymmetric imagery. Products are introduced through looks first, then details — the way a stylist would present them.",
    developmentApproach:
      "A headless commerce build with fast image delivery, shoppable lookbooks, size guidance and a streamlined three-step checkout.",
    outcome:
      "A concept for boutiques ready to compete on brand rather than discount — editorial presence with a store that works quietly underneath.",
    stack: ["Next.js", "Shopify Storefront API", "Framer Motion"],
  },
  {
    slug: "kinetic-club",
    name: "Kinetic Club",
    industry: "Fitness & Gym",
    category: "Websites",
    services: ["Website Development", "Custom Web Applications"],
    summary:
      "A high-energy yet refined gym website with class booking and membership built in.",
    isConcept: true,
    year: "2026",
    palette: ["#0b0b0b", "#d6b77a", "#e9e9e9"],
    visual: "fitness",
    objectives: [
      "Capture the energy of the club without visual noise",
      "Let members book classes in seconds",
      "Present memberships with complete clarity",
    ],
    designApproach:
      "Bold condensed rhythms balanced with black space and a single metallic accent. Motion is used like a metronome — purposeful, never frantic.",
    developmentApproach:
      "A Next.js site with a live class timetable, member authentication and a booking flow designed to connect to the club's existing scheduling platform.",
    outcome:
      "The concept demonstrates how a fitness brand can feel premium and motivating while turning visitors into members.",
    stack: ["Next.js", "Supabase Auth", "GSAP"],
  },
  {
    slug: "meridian-dashboard",
    name: "Meridian",
    industry: "Business Intelligence Dashboard",
    category: "Applications",
    services: ["Custom Web Applications", "UI/UX Design"],
    summary:
      "A calm operations dashboard that turns sales, stock and team data into confident daily decisions.",
    isConcept: true,
    year: "2026",
    palette: ["#0a0a0a", "#c6c6c6", "#d6b77a"],
    visual: "dashboard",
    objectives: [
      "Replace scattered spreadsheets with one trusted view",
      "Surface what needs attention today, not everything at once",
      "Make dense data readable for non-analysts",
    ],
    designApproach:
      "A restrained, near-monochrome interface where gold is reserved for what matters. Clear hierarchy, tabular figures and progressive disclosure keep complex data approachable.",
    developmentApproach:
      "A React application with role-based access, real-time data subscriptions, accessible charts and exportable reports, structured to connect with existing business systems.",
    outcome:
      "A concept for growing businesses that have outgrown spreadsheets and need a single, elegant source of truth.",
    stack: ["React", "TypeScript", "PostgreSQL", "Supabase Realtime"],
  },
  {
    slug: "aurum-launch",
    name: "Aurum",
    industry: "Premium Brand Launch",
    category: "Branding",
    services: ["Brand Identity", "Website Development", "Interactive Experiences"],
    summary:
      "A cinematic launch page and identity for a premium product — monumental type, measured motion, one clear call to action.",
    isConcept: true,
    year: "2026",
    palette: ["#050505", "#d6b77a", "#f5f3ef"],
    visual: "landing",
    objectives: [
      "Create anticipation before a product launch",
      "Establish an identity with immediate premium presence",
      "Convert attention into early-access sign-ups",
    ],
    designApproach:
      "A single, scroll-driven narrative: monumental wordmark, product revealed in light, then a clear invitation. The identity system extends into social and campaign assets.",
    developmentApproach:
      "A performance-budgeted landing page with GPU-friendly motion, progressive enhancement for low-power devices and a sign-up flow connected to the client's email platform.",
    outcome:
      "The concept shows how a launch can feel like an event — and how identity, page and campaign work as one system.",
    stack: ["Next.js", "GSAP", "Three.js", "Resend"],
  },
];

export const projectCategories: ("All" | ProjectCategory)[] = [
  "All",
  "Websites",
  "E-Commerce",
  "Applications",
  "Branding",
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export function getProjectsBySlugs(slugs: string[]) {
  return slugs.map(getProject).filter((p): p is Project => Boolean(p));
}
