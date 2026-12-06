import { useTranslations } from "next-intl";
import { cn } from "@/src/lib/utils";
import { LocaleSwitcher } from "./locale-switcher";
import { serviceNav } from "./nav-config";
import { ThemeToggle } from "./theme-toggle";

export function TopBar({ transparent = false }: { transparent?: boolean }) {
  const t = useTranslations("services");

  return (
    <div
      className={cn(
        "hidden h-9 w-full items-center justify-between px-6 text-white transition-colors duration-700 ease-in-out desktop:flex",
        // Glass black over the hero, solid black after scrolling or when the header is hovered
        transparent
          ? "bg-black/60 backdrop-blur-md group-hover/header:bg-black"
          : "bg-black",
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

      <div className="flex items-center gap-8">
        <ThemeToggle className="border-white/40 bg-transparent" />
        <LocaleSwitcher />
      </div>
    </div>
  );
}
