import {
  Clapperboard,
  ShoppingBag,
  Ticket,
  Trophy,
  Video,
  type LucideIcon,
} from "lucide-react";
import { siteConfig } from "@/config/site";

export interface NavItem {
  key: string; // translation key in "nav"
  href: string;
  /** Path prefix used to decide the active link (defaults to href). */
  match?: string;
  highlight?: boolean;
}

export const mainNav: NavItem[] = [
  { key: "home", href: "/" },
  { key: "news", href: "/news" },
  { key: "photos", href: "/gallery" },
  { key: "team", href: "/team-players", match: "/team" },
  { key: "matches", href: "/match-center/upcoming", match: "/match-center" },
  { key: "academy", href: "/academy", highlight: true },
];

// Mobile menu only. Add "profile" (پروفایل) to the "nav" messages in fa.json / en.json.
export const mobileExtraNav: NavItem[] = [
  { key: "about", href: "/about" },
  { key: "profile", href: "/profile" },
];

export interface ServiceItem {
  key: string; // translation key in "services"
  href: string;
  icon: LucideIcon;
}

export const serviceNav: ServiceItem[] = [
  { key: "streaming", href: siteConfig.urls.streaming, icon: Video },
  { key: "tmedia", href: siteConfig.urls.tmedia, icon: Clapperboard },
  { key: "ticket", href: siteConfig.urls.ticket, icon: Ticket },
  { key: "fanclub", href: siteConfig.urls.fanclub, icon: Trophy },
  { key: "shop", href: siteConfig.urls.shop, icon: ShoppingBag },
];

export const academyNav: NavItem[] = [{ key: "mainSite", href: "/" }];

/** Header menu of /tv */
export const tvNav: NavItem[] = [
  { key: "tvHome", href: "/tv" },
  { key: "tvPrograms", href: "/tv#programs" },
];

/** Header menu of /video */
export const videoNav: NavItem[] = [
  { key: "videoHome", href: "/video" },
  { key: "videoHighlights", href: "/video/categories/highlights" },
  { key: "videoFullMatch", href: "/video/categories/full-match" },
  { key: "videoExclusive", href: "/video/categories/exclusive" },
];
