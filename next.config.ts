import type { NextConfig } from "next";

// Cache Components is intentionally off. Opportunity data comes from a live
// source, so data routes render per request and the data is cached in memory
// by the data layer (see lib/data/source.ts). Builds never depend on the
// source being reachable and a failed fetch is never cached.
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
