import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [".next/**", "node_modules/**", "out/**", "next-env.d.ts"],
  },
  {
    rules: {
      // R3F uses lowercase JSX intrinsics with props the DOM rule does not know.
      "react/no-unknown-property": "off",
    },
  },
  {
    // The R3F frame loop mutates Three.js objects (uniforms, vectors, camera)
    // every frame by design — outside React's render, never in it.
    files: ["src/scenes/**/*.{ts,tsx}"],
    rules: { "react-hooks/immutability": "off" },
  },
];

export default config;
