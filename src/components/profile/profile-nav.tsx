"use client";

import { Bell, Gift, Headset, MapPin, Package, UserRound, UserCog } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useAuthUser } from "@/src/components/auth/auth-provider";
import { Link, usePathname } from "@/src/i18n/navigation";
import { formatNumber } from "@/src/lib/format";
import { useUnreadCount } from "@/src/lib/queries/notifications";
import { cn } from "@/src/lib/utils";

const items = [
  { href: "/profile", key: "overview", icon: UserRound, exact: true },
  { href: "/profile/orders", key: "orders", icon: Package },
  { href: "/profile/rewards", key: "rewards", icon: Gift },
  { href: "/profile/addresses", key: "addresses", icon: MapPin },
  { href: "/profile/notifications", key: "notifications", icon: Bell },
  { href: "/profile/support", key: "support", icon: Headset },
  { href: "/profile/account", key: "account", icon: UserCog },
] as const;

/** Tabs shown above every page of the account area. */
export function ProfileNav() {
  const t = useTranslations("account.nav");
  const locale = useLocale();
  const pathname = usePathname();
  const user = useAuthUser();
  const { data: unread = 0 } = useUnreadCount(user?.unread ?? 0, Boolean(user));

  return (
    <nav aria-label={t("label")} className="border-b border-border bg-card/60">
      <ul className="page-container flex gap-1 overflow-x-auto py-2">
        {items.map(({ href, key, icon: Icon, ...rest }) => {
          const active = "exact" in rest ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold transition-colors",
                  active ? "bg-brand text-brand-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="size-4" aria-hidden />
                {t(key)}
                {key === "notifications" && unread > 0 && (
                  <span className={cn("grid min-w-5 place-items-center rounded-full px-1 text-[11px] leading-5", active ? "bg-white text-brand" : "bg-brand text-brand-foreground")}>
                    {unread > 99 ? "99+" : formatNumber(unread, locale)}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
