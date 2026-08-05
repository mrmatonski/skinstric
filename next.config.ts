import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hide the Next.js "N" badge (bottom-left) during `next dev`.
  // Production / wandag has no indicator.
  devIndicators: false,
};

export default nextConfig;
