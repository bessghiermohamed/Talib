import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  // Fix: `ignoreBuildErrors: true` silently masked real type errors during
  // `next build`. The offending example files are now excluded in
  // tsconfig.json, so type checking is safely re-enabled.
  typescript: {
    ignoreBuildErrors: false,
  },
  reactStrictMode: true,
};

export default nextConfig;
