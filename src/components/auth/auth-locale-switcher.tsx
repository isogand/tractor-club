"use client";

import { Check } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "@/src/i18n/navigation";
import { cn } from "@/src/lib/utils";

const labels = { fa: "فارسی", en: "English" } as const;
type AppLocale = keyof typeof labels;

/** Tiny inline flags (same as the ones in LocaleSwitcher; copied so this file has no extra imports). */
function Flag({ locale }: { locale: AppLocale }) {
  const cls = "h-3.5 w-5 shrink-0 rounded-[2px]";
  if (locale === "fa") {
    return (
      <svg viewBox="0 0 30 20" aria-hidden className={cls}>
        <rect width="30" height="6.67" fill="#239f40" />
        <rect y="6.67" width="30" height="6.67" fill="#fff" />
        <rect y="13.33" width="30" height="6.67" fill="#da0000" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 60 30"
      aria-hidden
      className={cls}
      preserveAspectRatio="none"
    >
      <rect width="60" height="30" fill="#012169" />
      <path d="M0 0L60 30M60 0L0 30" stroke="#fff" strokeWidth="6" />
      <path d="M0 0L60 30M60 0L0 30" stroke="#C8102E" strokeWidth="2.5" />
      <path d="M30 0V30M0 15H60" stroke="#fff" strokeWidth="10" />
      <path d="M30 0V30M0 15H60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}

/**
 * Language picker for the login page.
 * The shared LocaleSwitcher opens its menu in a portal on <body> (z-50), which would sit BEHIND the
 * full-screen login overlay (z-100). This one renders its list inside the overlay instead.
 */
export function AuthLocaleSwitcher() {
  const t = useTranslations("common");
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function switchTo(next: AppLocale) {
    setOpen(false);
    if (next === locale) return;
    // read the query string on click, so no <Suspense> is needed
    router.replace(`${pathname}${window.location.search}`, { locale: next });
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label={t("language")}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-11 items-center gap-2 rounded-md px-2 text-sm font-semibold"
      >
        <Flag locale={locale} />
        {locale.toUpperCase()}
        <span
          aria-hidden
          className="border-x-4 border-t-[5px] border-x-transparent border-t-current"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t("language")}
          className="absolute end-0 top-full z-10 mt-1 min-w-40 rounded-lg bg-white p-1 text-black shadow-lg ring-1 ring-black/10"
        >
          {(Object.keys(labels) as AppLocale[]).map((l) => (
            <li key={l} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={l === locale}
                lang={l}
                onClick={() => switchTo(l)}
                className={cn(
                  "flex w-full items-center justify-between gap-6 rounded-md px-2 py-2 text-sm hover:bg-neutral-100",
                  l === locale && "font-semibold",
                )}
              >
                <span className="flex items-center gap-2">
                  <Flag locale={l} />
                  {labels[l]}
                </span>
                {l === locale && <Check className="size-4" aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
