import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const nextConfig: NextConfig = {
  output: "standalone",
  basePath,

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.tractor-club.com",
      },
    ],
    qualities: [75, 85, 90],
  },
};

export default withNextIntl(nextConfig);
