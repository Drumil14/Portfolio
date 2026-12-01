import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The hero owns a single long-lived WebGL context + RAF loop; Strict Mode's
  // dev-only double mount/unmount would force a redundant context teardown.
  reactStrictMode: false,
  devIndicators: false,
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
