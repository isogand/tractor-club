import { useLocale, useTranslations } from "next-intl";
import { formatNumber } from "@/src/lib/format";
import { cn } from "@/src/lib/utils";
import type { Match } from "@/src/types";

/**
 * Score as three flex items (not one "1 - 5" string), so in RTL it is not reordered by the bidi algorithm.
 * The first number belongs to the first (home) team of the row, so for away matches the order is flipped.
 */
export function MatchScore({
  score,
  isHome = true,
  className,
}: {
  score: NonNullable<Match["score"]>;
  /** Is the club the home team? The home team is always shown first. */
  isHome?: boolean;
  className?: string;
}) {
  const t = useTranslations("match");
  const locale = useLocale();
  const [first, second] = isHome
    ? [score.club, score.opponent]
    : [score.opponent, score.club];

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
      <span aria-hidden>{formatNumber(first, locale)}</span>
      <span aria-hidden>–</span>
      <span aria-hidden>{formatNumber(second, locale)}</span>
    </div>
  );
}
