import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages now read live data from the database on every request, so the
  // Assignment 3 cacheComponents / partialPrefetching settings were removed.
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
