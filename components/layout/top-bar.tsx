import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { LocaleSwitcher } from "./locale-switcher";
import { serviceNav } from "./nav-config";
import { ThemeToggle } from "./theme-toggle";

export function TopBar({ transparent = false }: { transparent?: boolean }) {
  const t = useTranslations("services");

  return (
    <div
      className={cn(
        "group/topbar px-6 hidden h-9 w-full items-center justify-between text-white transition-colors duration-300 desktop:flex desktop:px-6",
        transparent ? "bg-black/60 hover:bg-black" : "bg-black",
      )}
    >
      <nav aria-label={t("label")} className="flex items-center">
        {serviceNav.map(({ key, href, icon: Icon }, index) => (
          <div key={key} className="flex items-center font-medium">
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-[13px] text-neutral-300 transition-colors hover:text-accent"
              dir="rtl"
            >
              <Icon className="size-4" aria-hidden />
              {t(key)}
            </a>

            {index !== serviceNav.length - 1 && (
              <div className="mx-4 h-3 w-px bg-neutral-900" />
            )}
          </div>
        ))}
      </nav>

      <div className="desktop:gap-8 desktop:flex hidden items-center gap-4">
        <ThemeToggle className="border-white/40 bg-transparent" />
        <LocaleSwitcher />
      </div>
    </div>
  );
}
