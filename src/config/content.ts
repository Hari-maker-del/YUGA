import type { ProcessStep } from "@/types";

/** How YUGA works — the five-step creative loop shared by every universe. */
export const processSteps: ProcessStep[] = [
  {
    index: "01",
    title: "Choose",
    body: "Enter the universe that matches your idea.",
    detail: "Fashion, Architecture, Accessories, Interior or Digital — each with its own tools and vocabulary.",
  },
  {
    index: "02",
    title: "Imagine",
    body: "Describe it, select the details, add a reference.",
    detail: "Garments and fabrics, building types and materials, rooms and styles, products and finishes, or features and platforms.",
  },
  {
    index: "03",
    title: "Create",
    body: "YUGA's AI turns your brief into a concept.",
    detail: "Each universe engineers its own prompts, so results speak the language of the discipline.",
  },
  {
    index: "04",
    title: "Refine",
    body: "Iterate, vary and edit until it feels right.",
    detail: "Start from any result, adjust the details and create the next version — failed generations are never charged.",
  },
  {
    index: "05",
    title: "Collect & connect",
    body: "Save to projects and carry ideas across universes.",
    detail: "Design a villa, then its interiors, a matching wardrobe, jewellery — and a website to present them all.",
  },
];

/** The cross-universe journey that defines YUGA. */
export const ecosystemChain = [
  { universe: "architecture", step: "Design a luxury villa" },
  { universe: "interior", step: "Shape its rooms" },
  { universe: "fashion", step: "Dress its world" },
  { universe: "accessories", step: "Craft matching pieces" },
  { universe: "digital", step: "Plan the site that presents it all" },
] as const;

export const pillars = [
  {
    title: "Five universes, one identity",
    body: "Specialised tools for five creative disciplines, connected by one account, one library and one design language.",
  },
  {
    title: "Domain intelligence",
    body: "Every universe understands its craft — silhouettes, structure, gemstones, light, software — not just generic prompts.",
  },
  {
    title: "Ideas that travel",
    body: "Carry the aesthetic of one creation into another universe and build collections that belong together.",
  },
  {
    title: "Honest by design",
    body: "Credits are controlled on our servers, failed generations are refunded automatically, and nothing is faked.",
  },
  {
    title: "Private by default",
    body: "Your references and creations are stored privately and are visible only to you.",
  },
  {
    title: "Built to become real",
    body: "When an idea is ready, YUGA's studio team can take your Digital plans from concept to launched product.",
  },
];

export const principles = [
  { title: "Restraint", body: "We remove until only the essential remains — then refine what is left." },
  { title: "Intention", body: "Every colour, word and movement must earn its place in the composition." },
  { title: "Craft", body: "We sweat the hairlines, the easing curves and the empty states others ignore." },
  { title: "Clarity", body: "Beautiful is not enough. People must understand, instantly, what to do next." },
];

export const faqs: { q: string; a: string }[] = [
  {
    q: "What is YUGA?",
    a: "YUGA is an AI-powered creative ecosystem with five universes — Fashion, Architecture, Accessories, Interior and Digital. Each universe has its own specialised workspace, and all of them share one account, one credit wallet and one creative library.",
  },
  {
    q: "Do I need design experience?",
    a: "No. Each workspace guides you with the options that matter for its discipline — garments and fabrics, building types and materials, rooms and styles — so you can describe an idea in plain language and refine from there.",
  },
  {
    q: "How do credits work?",
    a: "Each generation uses credits, which are reserved on our servers when you start and refunded automatically if the generation fails. New accounts receive welcome credits. Your balance and full transaction history are always visible in your account.",
  },
  {
    q: "Can I use my own photos?",
    a: "Yes. Fashion, Architecture, Accessories and Interior accept reference images — for example, upload a photo of your living room to redesign it. Uploads are stored privately and are only visible to you.",
  },
  {
    q: "Are architecture concepts construction-ready?",
    a: "No. Architecture creations are visual concepts for exploration. They are not construction drawings, engineering documents or structurally approved designs. Always work with a licensed architect and engineer before building.",
  },
  {
    q: "What does Digital Universe produce today?",
    a: "Digital Universe turns your idea into a structured product plan: requirements, features, screens, user journeys, a data model, a recommended technology stack and a testing and launch checklist. Automatic code generation and deployment are on our roadmap — today, YUGA's studio team can build the product with you.",
  },
  {
    q: "Who owns what I create?",
    a: "Your prompts, uploads and creations belong to you and are private to your account. Please review the terms of the AI providers we use, which are summarised in our Terms of Service.",
  },
  {
    q: "Are paid plans available?",
    a: "Not yet. Plans are being finalised and payments are not enabled. Every new account starts with free welcome credits; we will announce pricing before any paid plan launches.",
  },
];
