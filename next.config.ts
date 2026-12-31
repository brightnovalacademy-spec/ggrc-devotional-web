import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@react-pdf/renderer", "pdfkit", "fontkit", "web-push"],
  outputFileTracingIncludes: {
    "/api/pdf/**": ["./node_modules/pdfkit/js/**/*"],
  },
  images: {
    unoptimized: false,
  },
};

export default nextConfig;
