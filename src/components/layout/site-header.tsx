"use client";

import { Search, Star } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { LoginButton } from "@/src/components/auth/login-button";
import { Link, usePathname } from "@/src/i18n/navigation";
import { cn } from "@/src/lib/utils";

import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { academyNav, mainNav, tvNav, videoNav } from "./nav-config";
import { TopBar } from "./top-bar";
import { NotificationBell } from "@/src/components/notifications/notification-bell";
import { CartButton } from "@/src/components/shop/cart-button";

export function SiteHeader() {
  const t = useTranslations("nav");
  const pathname = usePathname();

  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
    };

    onScroll();

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const transparent = (pathname === "/" || pathname === "/video") && !scrolled;

  const isActive = (href: string, match?: string) =>
    href === "/" || href === "/video"
      ? pathname === href
      : pathname.startsWith(match ?? href);

  const items = pathname.startsWith("/academy")
    ? academyNav
    : pathname.startsWith("/tv")
      ? tvNav
      : pathname.startsWith("/video")
        ? videoNav
        : mainNav;

  return (
    <header className="group/header sticky top-0 z-header">
      <TopBar transparent={transparent} />

      <div
        className={cn(
          "on-brand overflow-hidden pt-safe-t text-white",
          "transition-colors duration-700 ease-in-out desktop:overflow-visible",
          transparent
            ? "bg-transparent group-hover/header:bg-brand"
            : "bg-brand",
        )}
      >
        <div className=" relative flex h-18 items-center justify-between desktop:h-header">
          {/* Navigation */}
          <div className="h-full items-center flex">
            <MobileMenu className="desktop:hidden" />

            <nav
              aria-label={t("label")}
              className="hidden h-full items-center gap-9 ps-8 desktop:flex"
            >
              {items.map((item) => {
                const active = isActive(item.href, item.match);

                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group/nav relative flex h-full items-center justify-center",
                      "cursor-pointer whitespace-nowrap text-center",
                      "text-[15px] font-bold transition-colors duration-300",
                      active ? "text-accent" : "text-white",
                      "after:absolute after:inset-x-0 after:-bottom-px",
                      "after:h-0.5 after:origin-center after:scale-x-0",
                      "after:bg-white after:transition-transform after:duration-700 after:ease-out",
                      "hover:after:scale-x-100",
                    )}
                  >
                    {t(item.key)}

                    {item.highlight && (
                      <Star
                        aria-hidden
                        className={cn(
                          "absolute top-2.5 -inset-e-0.5 size-3.5",
                          "fill-accent text-accent",
                          "transition-transform duration-700",
                          "group-hover/nav:rotate-180",
                        )}
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Logo */}
          <Logo
            solid={!transparent}
            className={cn(
              "absolute left-1/2 top-1/2 size-14",
              "-translate-x-1/2 -translate-y-1/2",
              "desktop:-top-4 desktop:size-18 desktop:translate-y-0",
            )}
          />

          {/* Actions */}
          <div className="flex items-center justify-center gap-6 px-6">
            <div className="hidden rounded-full hover:bg-white/10 desktop:grid">
              <CartButton />
            </div>
            <NotificationBell />
            <Link
              href="/search"
              aria-label={t("search")}
              className="hidden size-11 place-items-center rounded-full hover:bg-white/10 desktop:grid"
            >
              <Search className="size-5" />
            </Link>

            <LoginButton className="h-8 rounded-lg border-white px-4 text-sm text-white hover:bg-white/10" />
          </div>
        </div>
      </div>
    </header>
  );
}
