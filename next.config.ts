import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ["127.0.0.1"],
  outputFileTracingIncludes: {
    "/": ["./evidence/final/final-evaluation.v1.json"],
    "/evidence": ["./evidence/archive-manifest.json"],
    "/evidence/artifacts/*": ["./evidence/**/*"],
  },
};

export default nextConfig;
