import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  experimental: {
    optimizePackageImports: ["lucide-react", "@react-three/drei", "framer-motion"],
  },
  async redirects() {
    return [
      { source: "/services", destination: "/universes/digital", permanent: true },
      { source: "/work", destination: "/showcase", permanent: true },
      { source: "/work/:slug", destination: "/showcase/:slug", permanent: true },
      { source: "/auth", destination: "/login", permanent: true },
      // Former single-page studio → the universe dashboards
      { source: "/studio", destination: "/dashboard", permanent: true },
      { source: "/studio/:universe", destination: "/dashboard/:universe/create", permanent: true },
      // Routes from the previous YUGA app (specific rules before general ones)
      { source: "/worlds/interiors", destination: "/universes/interior", permanent: true },
      { source: "/worlds/:slug", destination: "/universes/:slug", permanent: true },
      { source: "/creations", destination: "/library", permanent: true },
      { source: "/explore", destination: "/showcase", permanent: true },
    ];
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
