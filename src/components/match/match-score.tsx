import { useLocale, useTranslations } from "next-intl";
import { formatNumber } from "@/src/lib/format";
import { cn } from "@/src/lib/utils";
import type { Match } from "@/src/types";

/**
 * Score as three flex items (not one "1 - 5" string), so in RTL the club's score
 * stays next to the club's logo instead of being reordered by the bidi algorithm.
 */
export function MatchScore({
  score,
  className,
}: {
  score: NonNullable<Match["score"]>;
  className?: string;
}) {
  const t = useTranslations("match");
  const locale = useLocale();
  return (
    <div
      role="img"
      aria-label={t("scoreLabel", {
        club: score.club,
        opponent: score.opponent,
      })}
      className={cn(
        "flex items-center gap-2 rounded-lg bg-muted px-4 py-1.5 text-xl font-bold tabular-nums",
        className,
      )}
    >
      <span aria-hidden>{formatNumber(score.club, locale)}</span>
      <span aria-hidden>–</span>
      <span aria-hidden>{formatNumber(score.opponent, locale)}</span>
    </div>
  );
}
