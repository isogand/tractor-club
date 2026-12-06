"use client";

import { Menu, Star, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { Button } from "@/src/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/src/components/ui/sheet";
import { Link, usePathname } from "@/src/i18n/navigation";
import { cn } from "@/src/lib/utils";
import { LocaleSwitcher } from "./locale-switcher";
import { Logo } from "./logo";
import { mainNav, mobileExtraNav } from "./nav-config";
import { ThemeToggle } from "./theme-toggle";

export function MobileMenu({ className }: { className?: string }) {
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);

  // Close after navigating (SPA navigation does not unmount the header)
  // useEffect(() => setOpen(false), [pathname]);

  // Order: home … matches, about, profile, academy (highlighted one goes last)
  const items = [
    ...mainNav.filter((i) => !i.highlight),
    ...mobileExtraNav,
    ...mainNav.filter((i) => i.highlight),
  ];
  const isActive = (href: string, match?: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(match ?? href);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={tc("openMenu")}
            className={cn("hover:bg-white/10", className)}
          />
        }
      >
        <Menu className="size-6" />
      </SheetTrigger>

      <SheetContent
        side="top"
        initialFocus={() => bodyRef.current}
        className="bottom-0 h-auto flex-col gap-0 rounded-none border-0 border-b-0 bg-background p-0 [&>button]:hidden flex"
      >
        <SheetTitle className="sr-only">{tc("menu")}</SheetTitle>

        <div className="on-brand relative flex h-[calc(4.5rem+env(safe-area-inset-top,0px))] shrink-0 items-center overflow-hidden bg-brand px-4 pt-safe-t text-white">
          <SheetClose
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label={tc("closeMenu")}
                className="hover:bg-white/10"
              />
            }
          >
            <X className="size-6" />
          </SheetClose>
          <Logo
            solid
            className="absolute left-1/2 top-1/2 size-14 -translate-x-1/2 -translate-y-1/2 [mt:calc(env(safe-area-inset-top,0px)/2)]"
          />
        </div>

        {/* bottom padding = BottomNav height, because BottomNav stays visible above the menu */}
        <div
          ref={bodyRef}
          tabIndex={-1}
          className="flex flex-1 flex-col overflow-y-auto px-4 pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] pt-4 outline-none"
        >
          {/* locale first in the DOM → start edge (right in RTL); toggle ends up on the other side */}
          <div className="flex items-center justify-between">
            <LocaleSwitcher bordered />
            <ThemeToggle />
          </div>

          <nav aria-label={t("label")} className="mt-6 flex flex-col">
            {items.map((item) => {
              const active = isActive(item.href, item.match);
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative self-start py-2 text-xl font-medium transition-colors",
                    active
                      ? "text-accent"
                      : "text-foreground hover:text-accent",
                  )}
                >
                  {t(item.key)}
                  {item.highlight && (
                    <Star
                      aria-hidden
                      className="absolute -inset-e-2.5 top-0.5 size-4 fill-accent text-accent"
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </SheetContent>
    </Sheet>
  );
}
