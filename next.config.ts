import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@react-pdf/renderer", "web-push"],
  images: {
    unoptimized: false,
  },
};

export default nextConfig;
