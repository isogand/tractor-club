"use client";

import { Check } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { usePathname, useRouter } from "@/src/i18n/navigation";
import { cn } from "@/src/lib/utils";

const labels = { fa: "فارسی", en: "English" } as const;
type AppLocale = keyof typeof labels;

/** Tiny inline flags (no extra dependency, same on every OS). */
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
 * Trigger = flag + code + small filled caret (flag first in the DOM, so it sits at the
 * start edge: right in RTL). `bordered` is the outlined variant used inside the mobile menu.
 */
export function LocaleSwitcher({
  className,
  bordered = false,
}: {
  className?: string;
  bordered?: boolean;
}) {
  const t = useTranslations("common");
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function switchTo(next: AppLocale) {
    const qs = searchParams.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { locale: next });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("language")}
        className={cn(
          "inline-flex h-11 items-center gap-2 rounded-md px-2 text-sm font-semibold",
          bordered && "h-10 gap-3 border border-foreground/80 px-4",
          className,
        )}
      >
        <Flag locale={locale} />
        {locale.toUpperCase()}
        <span
          aria-hidden
          className="border-x-[4px] border-t-[5px] border-x-transparent border-t-current"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {(Object.keys(labels) as AppLocale[]).map((l) => (
          <DropdownMenuItem
            key={l}
            lang={l}
            onClick={() => switchTo(l)}
            className="justify-between gap-6"
          >
            <span className="flex items-center gap-2">
              <Flag locale={l} />
              {labels[l]}
            </span>
            {l === locale && <Check className="size-4" aria-hidden />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
