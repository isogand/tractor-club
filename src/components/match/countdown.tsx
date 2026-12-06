"use client";

import { useLocale, useTranslations } from "next-intl";
import { useCountdown } from "@/src/hooks/use-countdown";
import { cn } from "@/src/lib/utils";

interface CountdownProps {
  target: string;
  /**
   * "default": large cells, for the Match Center hero.
   * "strip": compact bar pinned to the bottom of a MatchCard (like the live site).
   */
  variant?: "default" | "strip";
  className?: string;
}

export function Countdown({
  target,
  variant = "default",
  className,
}: CountdownProps) {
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

  if (variant === "strip") {
    // dir="ltr": days stay on the left and seconds on the right, in Persian too (as on the live site)
    return (
      <div
        dir="ltr"
        role="timer"
        aria-label={t("label")}
        className={cn(
          "flex h-13 w-full items-center justify-center gap-4 bg-white/5",
          className,
        )}
      >
        {cells.map(([unit, value]) => (
          <div
            key={unit}
            className="flex h-11 w-8 flex-col items-center justify-center"
          >
            <span className="text-body1 font-semibold tabular-nums text-secondary-500">
              {two(value)}
            </span>
            <span className="text-caption uppercase tracking-wide text-white">
              {t(unit)}
            </span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      role="timer"
      aria-label={t("label")}
      className={cn(
        "flex items-start justify-center gap-5 tabular-nums",
        className,
      )}
    >
      {cells.map(([unit, value]) => (
        <div key={unit} className="flex min-w-12 flex-col items-center">
          <span className="text-2xl font-bold text-accent">{two(value)}</span>
          <span className="text-xs text-white/70">{t(unit)}</span>
        </div>
      ))}
    </div>
  );
}
