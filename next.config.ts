import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // SOP markdown files are read from disk at runtime. Make sure they ship with the server bundle.
  outputFileTracingIncludes: {
    "/api/**": ["./sops/**/*.md"],
    "/**": ["./sops/**/*.md"],
  },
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
