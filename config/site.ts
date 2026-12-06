import { asset } from "@/src/lib/asset";

export const siteConfig = {
  name: "Tractor FC",
  logo: asset("/images/tractor-logo.svg"),
  timeZone: "Asia/Tehran",
  urls: {
    ticket: "https://ticket.tractor-club.com",
    // TODO: set the real URLs in .env.local
    streaming: process.env.NEXT_PUBLIC_STREAMING_URL ?? "#",
    tmedia: process.env.NEXT_PUBLIC_TMEDIA_URL ?? "#",
    fanclub: process.env.NEXT_PUBLIC_FANCLUB_URL ?? "#",
    shop: process.env.NEXT_PUBLIC_SHOP_URL ?? "#",
  },
  socials: {
    instagram: "#",
    telegram: "#",
    youtube: "#",
    x: "#",
  },
} as const;
