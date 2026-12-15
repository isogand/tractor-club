import { BadgeCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { formatDate } from "@/src/lib/format";
import type { Review } from "@/src/types";
import { Stars } from "./stars";


/** The reviews of a product, newest first. "Verified" = the author bought it. */
export function ReviewList({ reviews }: { reviews: Review[] }) {
  const t = useTranslations("shop");
  const locale = useLocale();

  if (reviews.length === 0) {
    return (
      <p className="py-6 text-center text-muted-foreground">
        {t("reviews.empty")}
      </p>
    );
  }

  return (
    <ul className="space-y-4">
      {reviews.map((review) => (
        <li
          key={review.id}
          className="rounded-2xl border border-border bg-card p-5 text-card-foreground"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span dir="auto" className="font-bold">
                {review.author}
              </span>
              {review.verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <BadgeCheck className="size-3.5" aria-hidden />
                  {t("reviews.verified")}
                </span>
              )}
              {review.mine && (
                <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand-text">
                  {t("reviews.mine")}
                </span>
              )}
            </div>
            <span className="text-xs text-muted-foreground">
              {formatDate(review.createdAt, locale)}
            </span>
          </div>
          <Stars value={review.rating} className="mt-2" />
          <p dir="auto" className="mt-3 whitespace-pre-line leading-8">
            {review.body}
          </p>
        </li>
      ))}
    </ul>
  );
}
