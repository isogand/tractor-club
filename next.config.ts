import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const isProduction = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  output: "export",

  ...(isProduction && {
    basePath: "/tractor-club",
  }),

  trailingSlash: true,

  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.tractor-club.com",
      },
    ],
    qualities: [75, 90],
  },

  async rewrites() {
    if (!isProduction) {
      return [
        {
          source: "/",
          destination: "/fa",
        },
      ];
    }

    return [];
  },
};

export default withNextIntl(nextConfig);
