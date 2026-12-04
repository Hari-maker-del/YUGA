import type { PlanetLook } from "@/types";

/**
 * The five YUGA universes — the single source of truth for landing pages,
 * workspaces, 3D planets and the AI prompt layer. Each universe defines its
 * own domain vocabulary and workspace fields, so no two workflows share a
 * generic form.
 */

export type UniverseSlug = "fashion" | "architecture" | "accessories" | "interior" | "digital";

export type FieldOption = { value: string; label: string };

export type WorkspaceField =
  | {
      kind: "select";
      id: string;
      label: string;
      options: FieldOption[];
      required?: boolean;
      hint?: string;
    }
  | {
      kind: "chips";
      id: string;
      label: string;
      options: FieldOption[];
      max?: number;
      hint?: string;
    }
  | { kind: "text"; id: string; label: string; placeholder?: string; maxLength?: number; hint?: string };

export type OutputKind = "image" | "plan";

export type Universe = {
  slug: UniverseSlug;
  index: string;
  name: string;
  /** "The art of …" */
  motto: string;
  headline: string;
  summary: string;
  description: string;
  /** Three-word identity for UI labels */
  essence: [string, string, string];
  /** Visual language for this universe's interfaces */
  identity: { mood: string; accent: string; texture: string };
  categories: { group: string; items: string[] }[];
  capabilities: string[];
  /** Capabilities that are planned, not yet built — always shown as roadmap */
  roadmap: string[];
  disclaimer?: string;
  workspace: {
    output: OutputKind;
    /** Category options for the primary selector */
    categoryLabel: string;
    categories: FieldOption[];
    fields: WorkspaceField[];
    referenceImage: false | { label: string; hint: string; editMode: boolean };
    promptLabel: string;
    promptPlaceholder: string;
    examples: string[];
    /** Credits per generation (server is authoritative; see lib/credits) */
    cost: number;
  };
  look: PlanetLook;
};

const opts = (...labels: string[]): FieldOption[] =>
  labels.map((label) => ({ value: label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""), label }));

export const universes: Universe[] = [
  {
    slug: "fashion",
    index: "01",
    name: "Fashion",
    motto: "The art of expression",
    headline: "Design the garment you can already see.",
    summary: "Imagine, generate and refine fashion — from a single silhouette to a complete collection.",
    description:
      "Fashion Universe understands garments, fabrics, silhouettes and styling. Describe a look or start from a reference, then explore colourways, materials and variations until a collection takes shape.",
    essence: ["Form", "Fabric", "Identity"],
    identity: { mood: "Editorial, expressive, luxurious", accent: "#d6b77a", texture: "silk" },
    categories: [
      { group: "Wardrobe", items: ["Men's fashion", "Women's fashion", "Casual wear", "Formal wear", "Streetwear"] },
      { group: "Occasion", items: ["Luxury fashion", "Bridal wear", "Traditional fashion", "Dresses and outfits"] },
      { group: "Pieces", items: ["Shirts, trousers and jackets", "Footwear and sneakers", "Fashion collections"] },
      { group: "Craft", items: ["Fabric and pattern", "Colour", "Silhouette"] },
    ],
    capabilities: [
      "Text-to-fashion design",
      "Reference-image-based creation",
      "Outfit concept generation",
      "Colour and fabric exploration",
      "Design variations",
      "Save and organise designs into collections",
    ],
    roadmap: ["Pattern and tech-pack export", "Virtual try-on"],
    workspace: {
      output: "image",
      categoryLabel: "Garment",
      categories: opts(
        "Evening gown",
        "Dress",
        "Suit",
        "Jacket or coat",
        "Shirt",
        "Trousers",
        "Streetwear set",
        "Bridal wear",
        "Traditional wear",
        "Sneakers",
        "Footwear",
        "Full outfit",
      ),
      fields: [
        { kind: "select", id: "wearer", label: "Designed for", options: opts("Womenswear", "Menswear", "Unisex") },
        {
          kind: "select",
          id: "style",
          label: "Style",
          options: opts("Luxury couture", "Minimalist", "Streetwear", "Avant-garde", "Traditional", "Resort", "Tailored"),
        },
        {
          kind: "chips",
          id: "fabrics",
          label: "Fabrics",
          max: 3,
          options: opts("Silk", "Satin", "Wool", "Linen", "Denim", "Leather", "Velvet", "Organza", "Knit", "Technical nylon"),
        },
        {
          kind: "select",
          id: "silhouette",
          label: "Silhouette",
          options: opts("Fitted", "A-line", "Oversized", "Draped", "Structured", "Flowing", "Column"),
        },
        {
          kind: "select",
          id: "pattern",
          label: "Pattern",
          options: opts("Solid", "Floral", "Geometric", "Stripes", "Paisley", "Embroidered", "Abstract print", "Houndstooth"),
        },
        { kind: "text", id: "palette", label: "Colour palette", placeholder: "e.g. champagne, ivory and black", maxLength: 80 },
        {
          kind: "select",
          id: "presentation",
          label: "Presentation",
          options: opts("Editorial photograph", "Runway look", "Fashion illustration", "Flat lay", "Studio lookbook"),
        },
      ],
      referenceImage: { label: "Reference image", hint: "A garment, mood or fabric to start from.", editMode: true },
      promptLabel: "Describe the design",
      promptPlaceholder: "A sculptural evening gown inspired by flowing liquid gold, with a dramatic open back…",
      examples: [
        "A tailored ivory suit with a sculpted shoulder and gold hardware",
        "Streetwear capsule inspired by brutalist architecture",
        "A modern bridal lehenga with restrained gold zardozi",
      ],
      cost: 1,
    },
    look: {
      color: "#d6b77a",
      accent: "#f5e3bb",
      metalness: 0.95,
      roughness: 0.28,
      radius: 0.62,
      orbit: 3.4,
      speed: 0.16,
      tilt: 0.08,
      ring: true,
      surface: "banded",
    },
  },
  {
    slug: "architecture",
    index: "02",
    name: "Architecture",
    motto: "The art of space",
    headline: "Explore buildings before the first line is drawn.",
    summary: "Generate architectural concepts, exteriors and spatial ideas across every style and scale.",
    description:
      "Architecture Universe speaks in building types, styles, materials and light. Explore villas, commercial landmarks and landscapes as visual concepts, then vary materials and settings to find the right direction.",
    essence: ["Space", "Structure", "Light"],
    identity: { mood: "Geometric, structural, monumental", accent: "#c9ccd1", texture: "concrete" },
    categories: [
      { group: "Residential", items: ["Residential houses", "Luxury villas", "Mansions"] },
      { group: "Public & commercial", items: ["Commercial buildings"] },
      { group: "Style", items: ["Modern architecture", "Traditional architecture", "Futuristic architecture"] },
      { group: "Context", items: ["Exterior concepts", "Landscape concepts", "Materials and finishes"] },
      { group: "Space", items: ["Conceptual floor plans", "Spatial arrangements"] },
    ],
    capabilities: [
      "Architectural concept generation",
      "Exterior visualisation",
      "Style exploration",
      "Material and colour customisation",
      "Reference-image workflows",
      "Design variations",
    ],
    roadmap: ["Massing studies in 3D", "Conceptual plan diagrams"],
    disclaimer:
      "Architecture concepts are visual explorations only. They are not construction drawings, engineering documents or structurally approved designs. Consult a licensed architect and engineer before building.",
    workspace: {
      output: "image",
      categoryLabel: "Building type",
      categories: opts(
        "Residential house",
        "Luxury villa",
        "Mansion",
        "Apartment building",
        "Office building",
        "Retail or showroom",
        "Hotel or resort",
        "Cultural building",
        "Pavilion",
        "Landscape",
      ),
      fields: [
        {
          kind: "select",
          id: "style",
          label: "Architectural style",
          options: opts(
            "Contemporary minimal",
            "Modernist",
            "Brutalist",
            "Tropical modern",
            "Traditional vernacular",
            "Neo-classical",
            "Parametric futuristic",
            "Mediterranean",
          ),
        },
        {
          kind: "chips",
          id: "materials",
          label: "Materials",
          max: 3,
          options: opts("Exposed concrete", "Glass", "Natural stone", "Timber", "Brick", "Steel", "Marble", "Rammed earth"),
        },
        {
          kind: "select",
          id: "spatial",
          label: "Spatial concept",
          options: opts("Open plan", "Courtyard-centred", "Split-level", "Cantilevered volumes", "Double-height living", "Indoor–outdoor flow"),
        },
        {
          kind: "select",
          id: "setting",
          label: "Setting",
          options: opts("Coastal", "Urban", "Hillside", "Forest", "Desert", "Lakeside", "Suburban"),
        },
        {
          kind: "select",
          id: "view",
          label: "View",
          options: opts("Exterior eye-level", "Aerial", "Entrance detail", "Courtyard", "Conceptual plan diagram"),
        },
        {
          kind: "select",
          id: "light",
          label: "Light",
          options: opts("Golden hour", "Soft daylight", "Blue hour", "Night illumination", "Overcast"),
        },
      ],
      referenceImage: { label: "Site or reference photo", hint: "A site, sketch or building you admire.", editMode: true },
      promptLabel: "Describe the concept",
      promptPlaceholder: "A cliffside villa with cantilevered terraces stepping down toward the sea…",
      examples: [
        "A courtyard house in Chettinad style reinterpreted with modern concrete",
        "A glass and timber pavilion floating over a still lake",
        "A minimal furniture showroom with monumental arched openings",
      ],
      cost: 1,
    },
    look: {
      color: "#c6c6c6",
      accent: "#ffffff",
      metalness: 1,
      roughness: 0.18,
      radius: 0.5,
      orbit: 4.6,
      speed: 0.12,
      tilt: -0.12,
      surface: "faceted",
    },
  },
  {
    slug: "accessories",
    index: "03",
    name: "Accessories",
    motto: "The art of detail",
    headline: "Precision, polished to perfection.",
    summary: "Create jewellery, watches, bags and luxury product concepts with exacting detail.",
    description:
      "Accessories Universe understands materials, finishes, gemstones and form. Design a single statement piece or a matching collection, then explore metals, textures and proportions in macro detail.",
    essence: ["Object", "Detail", "Craft"],
    identity: { mood: "Detailed, refined, precise", accent: "#e2c48a", texture: "polished metal" },
    categories: [
      { group: "Jewellery", items: ["Rings", "Necklaces", "Bracelets", "Earrings"] },
      { group: "Timepieces", items: ["Watches"] },
      { group: "Leather goods", items: ["Handbags", "Wallets", "Belts"] },
      { group: "Eyewear", items: ["Sunglasses"] },
      { group: "Objects", items: ["Luxury accessories", "Product design concepts"] },
    ],
    capabilities: [
      "Product concept generation",
      "Jewellery design exploration",
      "Material and finish variations",
      "Shape and style customisation",
      "Product visualisation",
      "Collection creation",
    ],
    roadmap: ["Manufacturing-ready CAD export"],
    workspace: {
      output: "image",
      categoryLabel: "Product",
      categories: opts(
        "Ring",
        "Necklace",
        "Bracelet",
        "Earrings",
        "Watch",
        "Handbag",
        "Wallet",
        "Sunglasses",
        "Belt",
        "Cufflinks",
        "Luxury object",
      ),
      fields: [
        {
          kind: "chips",
          id: "materials",
          label: "Materials",
          max: 3,
          options: opts("Yellow gold", "Rose gold", "White gold", "Platinum", "Sterling silver", "Titanium", "Leather", "Ceramic", "Acetate"),
        },
        {
          kind: "select",
          id: "shape",
          label: "Shape",
          options: opts("Round", "Geometric", "Organic", "Sculptural", "Linear", "Asymmetric"),
        },
        {
          kind: "select",
          id: "finish",
          label: "Finish",
          options: opts("High polish", "Brushed", "Hammered", "Matte", "Engraved", "Enamel"),
        },
        {
          kind: "chips",
          id: "stones",
          label: "Gemstones",
          max: 2,
          options: opts("None", "Diamond", "Emerald", "Sapphire", "Ruby", "Pearl", "Onyx"),
        },
        {
          kind: "select",
          id: "style",
          label: "Design language",
          options: opts("Classic heritage", "Minimal modern", "Art deco", "Organic", "Architectural", "Bold statement"),
        },
        {
          kind: "select",
          id: "presentation",
          label: "Presentation",
          options: opts("Macro product shot", "On model", "Floating studio render", "Flat lay", "Collection lineup"),
        },
      ],
      referenceImage: { label: "Reference image", hint: "A sketch, product or inspiration object.", editMode: true },
      promptLabel: "Describe the piece",
      promptPlaceholder: "A sculptural signet ring with a brushed gold band and a single inset emerald…",
      examples: [
        "A minimalist titanium watch with a smoked sapphire dial",
        "A structured leather handbag inspired by a temple gopuram",
        "Gold ear cuffs shaped like orbital rings",
      ],
      cost: 1,
    },
    look: {
      color: "#8a6f42",
      accent: "#d6b77a",
      metalness: 0.85,
      roughness: 0.5,
      radius: 0.38,
      orbit: 5.8,
      speed: 0.09,
      tilt: 0.1,
      ring: true,
      surface: "crater",
    },
  },
  {
    slug: "interior",
    index: "04",
    name: "Interior",
    motto: "The art of living",
    headline: "Reimagine every room you live in.",
    summary: "Redesign real rooms from a photograph or imagine new interiors from a description.",
    description:
      "Interior Universe understands rooms, furniture, lighting, materials and décor. Upload a photo of your space to restyle it, or describe a new interior and explore palettes, layouts and finishes.",
    essence: ["Mood", "Material", "Comfort"],
    identity: { mood: "Atmospheric, warm, elegant", accent: "#cdb79a", texture: "linen" },
    categories: [
      { group: "Home", items: ["Living rooms", "Bedrooms", "Kitchens", "Bathrooms"] },
      { group: "Work & hospitality", items: ["Offices", "Hotels", "Restaurants", "Commercial interiors"] },
      { group: "Elements", items: ["Furniture arrangements", "Lighting", "Décor", "Flooring", "Wall finishes", "Colour palettes"] },
    ],
    capabilities: [
      "Room redesign from uploaded photographs",
      "Text-to-interior concepts",
      "Interior style selection",
      "Furniture and décor exploration",
      "Colour and material changes",
      "Room concept collections",
    ],
    roadmap: ["Shoppable furniture matching", "Measured layout planning"],
    workspace: {
      output: "image",
      categoryLabel: "Room",
      categories: opts(
        "Living room",
        "Bedroom",
        "Kitchen",
        "Bathroom",
        "Dining room",
        "Home office",
        "Office",
        "Hotel suite",
        "Restaurant",
        "Retail interior",
      ),
      fields: [
        {
          kind: "select",
          id: "style",
          label: "Interior style",
          options: opts(
            "Japandi",
            "Modern luxury",
            "Scandinavian",
            "Mid-century modern",
            "Contemporary Indian",
            "Industrial",
            "Art deco",
            "Coastal",
          ),
        },
        { kind: "text", id: "palette", label: "Colour palette", placeholder: "e.g. warm oak, ivory and brass", maxLength: 80 },
        {
          kind: "chips",
          id: "materials",
          label: "Materials",
          max: 3,
          options: opts("Oak", "Walnut", "Marble", "Travertine", "Linen", "Velvet", "Brass", "Terrazzo", "Rattan"),
        },
        {
          kind: "select",
          id: "lighting",
          label: "Lighting",
          options: opts("Soft natural daylight", "Warm evening", "Layered ambient", "Dramatic accent"),
        },
        {
          kind: "select",
          id: "furniture",
          label: "Furniture approach",
          options: opts("Keep existing layout", "Minimal and open", "Layered and collected", "Statement pieces"),
        },
        {
          kind: "select",
          id: "layout",
          label: "Layout",
          options: opts("Open plan", "Zoned areas", "Symmetrical", "Conversation circle", "Focal wall"),
        },
        {
          kind: "chips",
          id: "decor",
          label: "Décor",
          max: 3,
          options: opts("Art pieces", "Plants", "Books", "Textiles", "Ceramics", "Mirrors", "Rugs"),
        },
      ],
      referenceImage: {
        label: "Photo of your room",
        hint: "Upload your current room to redesign it while keeping its architecture.",
        editMode: true,
      },
      promptLabel: "Describe the interior",
      promptPlaceholder: "Transform this living room into a calm Japandi space with low furniture and soft oak…",
      examples: [
        "A hotel suite with travertine walls and warm brass lighting",
        "A compact kitchen in deep green with marble counters",
        "A home office that feels like a private library",
      ],
      cost: 1,
    },
    look: {
      color: "#f5f3ef",
      accent: "#d6b77a",
      metalness: 0.1,
      roughness: 0.08,
      radius: 0.44,
      orbit: 7,
      speed: 0.07,
      tilt: -0.06,
      surface: "glass",
    },
  },
  {
    slug: "digital",
    index: "05",
    name: "Digital",
    motto: "The art of digital creation",
    headline: "From an idea to a product plan.",
    summary: "Turn a digital idea into structured requirements, features, screens and a build plan — websites, stores, apps and AI products.",
    description:
      "Digital Universe understands software. Describe what you want to build and it structures your requirements, plans features and screens, proposes a data model and technology stack, and outlines how to test and launch. Code generation and deployment are on the roadmap; YUGA's studio team can build it with you today.",
    essence: ["Logic", "Interface", "Intelligence"],
    identity: { mood: "Futuristic, intelligent, structured", accent: "#aeb8c4", texture: "circuit" },
    categories: [
      {
        group: "Website creation",
        items: ["Business websites", "Landing pages", "Portfolio websites", "Corporate websites", "Restaurant websites", "Retail websites", "Premium brand websites"],
      },
      {
        group: "E-commerce",
        items: ["Online stores", "Product catalogues", "Shopping experiences", "Cart and checkout", "Seller dashboards", "Order management"],
      },
      {
        group: "Web applications",
        items: ["SaaS platforms", "Booking systems", "CRM platforms", "Productivity applications", "Business management systems"],
      },
      { group: "Mobile applications", items: ["Android apps", "iOS apps", "Cross-platform applications"] },
      { group: "Dashboards & software", items: ["Admin dashboards", "Analytics dashboards", "Internal business tools", "Custom software"] },
      { group: "UI/UX design", items: ["Wireframes", "Interactive prototypes", "Design systems", "User journeys", "Responsive layouts"] },
      { group: "AI-powered products", items: ["AI assistants", "AI applications", "Automation tools", "AI integrations"] },
    ],
    capabilities: [
      "Understand and structure your idea",
      "Requirements and feature planning",
      "Screen and user-journey outline",
      "Data model and technology recommendations",
      "Testing and launch checklist",
      "Save plans to your projects",
    ],
    roadmap: [
      "UI/UX concept generation",
      "Functional application code generation",
      "Automated testing and refinement",
      "One-click deployment",
    ],
    workspace: {
      output: "plan",
      categoryLabel: "Project type",
      categories: opts(
        "Business website",
        "Landing page",
        "E-commerce store",
        "Web application",
        "SaaS platform",
        "Booking system",
        "Mobile app",
        "Dashboard",
        "Internal tool",
        "AI product",
      ),
      fields: [
        {
          kind: "select",
          id: "platform",
          label: "Platform",
          options: opts("Web", "Mobile (iOS and Android)", "Web and mobile", "Desktop web app"),
        },
        {
          kind: "chips",
          id: "features",
          label: "Key features",
          max: 6,
          options: opts(
            "User accounts",
            "Payments",
            "Product catalogue",
            "Bookings and scheduling",
            "Admin dashboard",
            "Analytics",
            "Search",
            "Notifications",
            "Content management",
            "Multi-language",
            "AI assistant",
            "Integrations and APIs",
          ),
        },
        { kind: "text", id: "audience", label: "Who is it for?", placeholder: "e.g. furniture buyers in Chennai", maxLength: 100 },
        {
          kind: "select",
          id: "stack",
          label: "Technology preference",
          options: opts("Recommend for me", "Next.js and React", "React Native", "Flutter", "Shopify", "No-code friendly"),
        },
        {
          kind: "select",
          id: "direction",
          label: "Design direction",
          options: opts("Luxury minimal", "Bold editorial", "Clean corporate", "Warm and friendly", "Data-dense"),
        },
        {
          kind: "select",
          id: "stage",
          label: "Stage",
          options: opts("Just an idea", "Have designs", "Rebuilding an existing product", "Scaling an existing product"),
        },
      ],
      referenceImage: false,
      promptLabel: "Describe what you want to build",
      promptPlaceholder: "I want to create a premium e-commerce platform for my furniture business…",
      examples: [
        "A premium e-commerce platform for my furniture showroom",
        "A booking app for a chain of fitness studios",
        "An internal dashboard to track supermarket stock across branches",
      ],
      cost: 1,
    },
    look: {
      color: "#121212",
      accent: "#c6c6c6",
      metalness: 0.9,
      roughness: 0.22,
      radius: 0.56,
      orbit: 8.4,
      speed: 0.05,
      tilt: -0.14,
      surface: "wire",
    },
  },
];

export const universeSlugs = universes.map((u) => u.slug);

export function getUniverse(slug: string): Universe | undefined {
  return universes.find((u) => u.slug === slug);
}

export function isUniverseSlug(value: string): value is UniverseSlug {
  return (universeSlugs as string[]).includes(value);
}
