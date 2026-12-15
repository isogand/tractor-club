"use client";

import { Minus, Plus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { formatNumber } from "@/src/lib/format";
import { cn } from "@/src/lib/utils";

/** − 2 + */
export function QtyStepper({
  value,
  max,
  onChange,
  className,
}: {
  value: number;
  max: number;
  onChange: (value: number) => void;
  className?: string;
}) {
  const t = useTranslations("shop");
  const locale = useLocale();
  const button =
    "grid size-10 place-items-center transition-colors hover:bg-foreground/10 disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <div
      className={cn(
        "inline-flex items-center overflow-hidden rounded-lg border border-border",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label={t("product.decrease")}
        className={button}
      >
        <Minus className="size-4" aria-hidden />
      </button>
      <span
        aria-live="polite"
        className="w-10 text-center font-bold tabular-nums"
      >
        {formatNumber(value, locale)}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={t("product.increase")}
        className={button}
      >
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  );
}
