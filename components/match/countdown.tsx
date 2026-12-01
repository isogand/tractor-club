"use client";

import { useLocale, useTranslations } from "next-intl";
import { useCountdown } from "@/hooks/use-countdown";
import { cn } from "@/lib/utils";

/**
 * Meant for dark backgrounds. Cells are plain flex items, so in RTL the order is
 * days → seconds starting from the right, with no extra work.
 */
export function Countdown({ target, className }: { target: string; className?: string }) {
  const t = useTranslations("countdown");
  const locale = useLocale();
  const time = useCountdown(target);

  const two = (n?: number) =>
    n === undefined
      ? "––"
      : new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-GB", {
          minimumIntegerDigits: 2,
          useGrouping: false,
        }).format(n);

  const cells = [
    ["days", time?.days],
    ["hours", time?.hours],
    ["minutes", time?.minutes],
    ["seconds", time?.seconds],
  ] as const;

  return (
    <div role="timer" aria-label={t("label")} className={cn("flex items-start justify-center gap-5 tabular-nums", className)}>
      {cells.map(([unit, value]) => (
        <div key={unit} className="flex min-w-12 flex-col items-center">
          <span className="text-2xl font-bold text-accent">{two(value)}</span>
          <span className="text-xs text-white/70">{t(unit)}</span>
        </div>
      ))}
    </div>
  );
}
