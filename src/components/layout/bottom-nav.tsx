import { useTranslations } from "next-intl";
import { serviceNav } from "./nav-config";

/**
 * Mobile / tablet quick links, full width (icons spread across tablets too).
 * The page wrapper needs `pb-[calc(4.25rem+env(safe-area-inset-bottom))] desktop:pb-0`.
 * z-[60] keeps it above the mobile menu sheet (z-50), which the reference also does.
 */
export function BottomNav() {
  const t = useTranslations("services");
  return (
    <nav
      aria-label={t("label")}
      className="fixed inset-x-0 bottom-0 z-[60] bg-black pb-safe-b text-white desktop:hidden"
    >
      <ul className="flex h-bottom-nav">
        {serviceNav.map(({ key, href, icon: Icon }) => (
          <li key={key} className="flex-1">
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-full flex-col items-center justify-center gap-1 text-xs text-white/80 transition-colors hover:text-white"
            >
              <Icon className="size-5" aria-hidden />
              {t(key)}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
