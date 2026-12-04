/**
 * Plan catalogue. Prices are deliberately NOT set: payments are not
 * integrated yet, so paid plans are shown as "coming soon" and cannot be
 * purchased. The Free plan's welcome credits are real (granted on sign-up
 * by the database trigger `handle_new_user`).
 */
export type Plan = {
  code: "free" | "creator" | "professional" | "business";
  name: string;
  audience: string;
  available: boolean;
  highlight?: boolean;
  allowance: string;
  features: string[];
};

export const WELCOME_CREDITS = 20;

export const plans: Plan[] = [
  {
    code: "free",
    name: "Free",
    audience: "For exploring every universe.",
    available: true,
    allowance: `${WELCOME_CREDITS} welcome credits`,
    features: [
      "All five universes",
      "Reference-image uploads",
      "Private creative library",
      "Projects and collections",
      "Automatic refunds on failed generations",
    ],
  },
  {
    code: "creator",
    name: "Creator",
    audience: "For individuals creating regularly.",
    available: false,
    allowance: "Monthly credit allowance",
    features: ["Everything in Free", "Monthly credits", "Higher-resolution exports", "Priority generation"],
  },
  {
    code: "professional",
    name: "Professional",
    audience: "For designers and studios.",
    available: false,
    highlight: true,
    allowance: "Larger monthly allowance",
    features: ["Everything in Creator", "Larger allowance", "Advanced refinement tools", "Commercial use guidance"],
  },
  {
    code: "business",
    name: "Business",
    audience: "For teams and companies.",
    available: false,
    allowance: "Pooled team credits",
    features: ["Everything in Professional", "Team workspaces", "Shared collections", "Dedicated support"],
  },
];
