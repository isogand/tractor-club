import { useLocale, useTranslations } from "next-intl";
import { formatNumber } from "@/src/lib/format";
import type { RatingSummary } from "@/src/types";
import { Stars } from "./stars";

/** Average score, number of reviews and how many gave 5, 4, 3, 2, 1 stars. */
export function ReviewSummary({ summary }: { summary: RatingSummary }) {
  const t = useTranslations("shop");
  const locale = useLocale();
  const n = (value: number) => formatNumber(value, locale);

  return (
    <div className="grid gap-6 tablet:grid-cols-[auto_1fr] tablet:items-center tablet:gap-10">
      <div className="text-center">
        <p className="text-5xl font-black tabular-nums">
          {summary.count ? n(summary.average) : "–"}
        </p>
        <Stars value={summary.average} size="size-5" className="mt-2" />
        <p className="mt-1 text-sm text-muted-foreground">
          {t("reviews.count", { count: n(summary.count) })}
        </p>
      </div>

      <ul className="space-y-2">
        {[5, 4, 3, 2, 1].map((stars, index) => {
          const count = summary.distribution[index];
          const percent = summary.count ? (count / summary.count) * 100 : 0;
          return (
            <li key={stars} className="flex items-center gap-3 text-sm">
              <span className="w-16 shrink-0 text-muted-foreground">
                {t("reviews.stars", { count: n(stars) })}
              </span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <span
                  className="block h-full rounded-full bg-yellow-400"
                  style={{ width: `${percent}%` }}
                />
              </span>
              <span className="w-8 text-end tabular-nums text-muted-foreground">
                {n(count)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
