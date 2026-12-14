import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Lets a production build run beside `next dev` without sharing .next.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [400, 640, 800, 1080, 1280, 1600, 1920],
    imageSizes: [32, 64, 96, 128, 256, 384],
    localPatterns: [
      { pathname: "/brand/**" },
      { pathname: "/images/**" },
      { pathname: "/api/media/file/**" },
    ],
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "@react-three/drei"],
  },
};

export default withPayload(withNextIntl(nextConfig), { devBundleServerPackages: false });
