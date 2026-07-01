/**
 * Next.js config (JS per CLAUDE.md — config files may be JS).
 * The architecture doc lists next.config.ts; Next 14 doesn't load a TS config,
 * so this is the .mjs equivalent.
 */
import { fileURLToPath } from "node:url";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Pin the build-trace root to this app (a parent lockfile exists in the
  // monorepo/home dir, which Next would otherwise infer incorrectly).
  outputFileTracingRoot: fileURLToPath(new URL(".", import.meta.url)),
  images: {
    formats: ["image/webp"],
    // Remote album/artist art is fetched over https; restrict to https hosts.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;
