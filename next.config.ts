import type { NextConfig } from "next";

// STATIC_EXPORT=1 writes a plain static site to `out/` (used for Cloudflare).
// The normal build, used by Vercel, is unaffected.
const isStaticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(isStaticExport && {
    output: "export",
    // There is no server to resize images in a static site
    images: { unoptimized: true },
  }),
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
