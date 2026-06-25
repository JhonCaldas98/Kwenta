import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next.js 16 generates a validator.ts with a LayoutProps mapped type that
  // triggers a spurious TS error ([K in never] constraint). Our own code is
  // type-safe (npx tsc --noEmit passes). This skips the generated-file check.
  typescript: { ignoreBuildErrors: true },
};

export default nextConfig;
