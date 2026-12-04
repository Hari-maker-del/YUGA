export type ServiceSlug =
  | "web-experiences"
  | "e-commerce"
  | "digital-products"
  | "ui-ux-design"
  | "brand-identity"
  | "creative-technology";

export type PlanetLook = {
  /** Base surface colour */
  color: string;
  /** Emissive/rim accent */
  accent: string;
  metalness: number;
  roughness: number;
  /** Visual radius in scene units */
  radius: number;
  /** Orbit radius in scene units */
  orbit: number;
  /** Orbit speed multiplier (radians/sec at 1x) */
  speed: number;
  /** Orbit tilt in radians */
  tilt: number;
  /** Optional ring around the planet */
  ring?: boolean;
  /** Surface treatment */
  surface: "banded" | "faceted" | "smooth" | "wire" | "glass" | "crater";
};

export type Service = {
  slug: ServiceSlug;
  index: string;
  /** Short name used on the universe planets */
  planetName: string;
  /** Full name used on the services page */
  name: string;
  tagline: string;
  summary: string;
  description: string;
  deliverables: string[];
  benefits: string[];
  technologies: string[];
  relatedProjects: string[];
  look: PlanetLook;
};

export type ProjectCategory =
  | "Websites"
  | "E-Commerce"
  | "Applications"
  | "Branding";

export type ProjectVisualVariant =
  | "furniture"
  | "supermarket"
  | "fashion"
  | "fitness"
  | "dashboard"
  | "landing";

export type Project = {
  slug: string;
  name: string;
  industry: string;
  category: ProjectCategory;
  services: string[];
  summary: string;
  /** Concept projects are clearly labelled as such everywhere they appear. */
  isConcept: boolean;
  year: string;
  palette: [string, string, string];
  visual: ProjectVisualVariant;
  objectives: string[];
  designApproach: string;
  developmentApproach: string;
  outcome: string;
  stack: string[];
};

export type ProcessStep = {
  index: string;
  title: string;
  body: string;
  detail: string;
};

export type NavItem = { label: string; href: string };
