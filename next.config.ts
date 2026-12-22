import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,

  serverExternalPackages: ["sherpa-onnx-node"],
  // Include the native runtime's shared libraries, not just its Node entry point.
  outputFileTracingIncludes: {
    "/api/say": ["./study-data/voice/**/*", "./node_modules/sherpa-onnx-linux-*/**/*"],
  },
  outputFileTracingExcludes: {
    "/api/say": ["./study-data/glosses.json", "./study-data/hsk*.json"],
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
