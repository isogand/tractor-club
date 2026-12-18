import { Award, MessageSquare, ShoppingBag, Trophy, UserPlus, type LucideIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/src/components/ui/button";
import { Link } from "@/src/i18n/navigation";
import { LEVELS, POINTS, type FanLevelKey, type FanReason, type LevelInfo } from "@/src/lib/fan/levels";
import { formatDate, formatNumber } from "@/src/lib/format";
import { cn } from "@/src/lib/utils";

export const levelTone: Record<FanLevelKey, { emblem: string; bar: string; text: string }> = {
  bronze: { emblem: "from-amber-600 to-amber-900 text-white", bar: "bg-amber-600", text: "text-amber-700 dark:text-amber-500" },
  silver: { emblem: "from-zinc-200 to-zinc-500 text-zinc-900", bar: "bg-zinc-400", text: "text-zinc-600 dark:text-zinc-300" },
  gold: { emblem: "from-yellow-300 to-yellow-600 text-yellow-950", bar: "bg-accent", text: "text-yellow-700 dark:text-accent" },
};

export interface RecentPoint { id: number; reason: FanReason; points: number; createdAt: string }

/** Shows where the fan stands: level, progress to the next one, how to earn more, what they earned lately. */
export function FanLevelCard({ info, recent }: { info: LevelInfo; recent: RecentPoint[] }) {
  const t = useTranslations("fan");
  const locale = useLocale();
  const n = (v: number) => formatNumber(v, locale);
  const tone = levelTone[info.level];

  const last = LEVELS[LEVELS.length - 1].from;
  const fill = Math.min(100, (info.points / last) * 100);

  const ways: { icon: LucideIcon; text: string }[] = [
    { icon: ShoppingBag, text: t("earn.order", { amount: n(POINTS.orderPer) }) },
    { icon: UserPlus, text: t("earn.referral", { points: n(POINTS.referral) }) },
    { icon: Trophy, text: t("earn.predict", { points: n(POINTS.predictionExact) }) },
    { icon: MessageSquare, text: t("earn.review", { points: n(POINTS.review) }) },
  ];

  return (
    <section aria-labelledby="fan-level-title" className="rounded-xl border border-border bg-card p-6 text-card-foreground tablet:px-14 tablet:py-10">
      <div className="grid gap-8 desktop:grid-cols-[1.2fr_1fr]">
        <div>
          <div className="flex items-center gap-4">
            <span className={cn("grid size-16 shrink-0 place-items-center rounded-full bg-linear-to-br shadow-lg", tone.emblem)} aria-hidden>
              <Award className="size-8" strokeWidth={1.75} />
            </span>
            <div>
              <h2 id="fan-level-title" className="text-sm text-muted-foreground">{t("title")}</h2>
              <p className={cn("text-3xl font-black", tone.text)}>{t(`level.${info.level}`)}</p>
            </div>
            <p className="ms-auto text-end">
              <span className="block text-3xl font-black tabular-nums">{n(info.points)}</span>
              <span className="text-sm text-muted-foreground">{t("pointsLabel")}</span>
            </p>
          </div>

          {/* progress across all three levels; the dots sit exactly on the level thresholds */}
          <div className="mt-8 px-2.5">
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={last}
              aria-valuenow={Math.min(info.points, last)}
              aria-label={t("title")}
              className="relative h-3 rounded-full bg-muted"
            >
              <div className={cn("h-full rounded-full transition-[width] duration-700", tone.bar)} style={{ width: `${fill}%` }} />
              {LEVELS.map((l) => (
                <span key={l.key} aria-hidden className="absolute top-1/2 flex w-0 -translate-y-1/2 justify-center" style={{ insetInlineStart: `${(l.from / last) * 100}%` }}>
                  <span className={cn("size-5 rounded-full border-2 border-card", info.points >= l.from ? levelTone[l.key].bar : "bg-muted-foreground/40")} />
                </span>
              ))}
            </div>
            <div className="relative mt-3 h-5 text-xs text-muted-foreground">
              {LEVELS.map((l) => (
                <span key={l.key} className="absolute flex w-0 justify-center" style={{ insetInlineStart: `${(l.from / last) * 100}%` }}>
                  <span className={cn("whitespace-nowrap", info.level === l.key && "font-bold text-foreground")}>{t(`level.${l.key}`)}</span>
                </span>
              ))}
            </div>
            <p className="mt-4 text-sm font-medium">
              {info.next !== null && info.nextLevel
                ? t("toNext", { points: n(info.next - info.points), level: t(`level.${info.nextLevel}`) })
                : t("top")}
            </p>
          </div>

          <h3 className="mt-8 text-lg font-black">{t("recent")}</h3>
          {recent.length === 0 ? (
            <p className="mt-2 text-sm leading-7 text-muted-foreground">{t("empty")}</p>
          ) : (
            <ul className="mt-3 divide-y divide-border rounded-xl border border-border">
              {recent.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{t(`reason.${r.reason}`)}</span>
                    <span className="text-xs text-muted-foreground">{formatDate(r.createdAt, locale, { day: "numeric", month: "long" })}</span>
                  </span>
                  <span className={cn("shrink-0 font-black tabular-nums", r.points < 0 ? "text-muted-foreground" : "text-win")} dir="ltr">{r.points > 0 ? "+" : "−"}{n(Math.abs(r.points))}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl bg-muted/50 p-5 tablet:p-6">
          <h3 className="text-lg font-black">{t("earnTitle")}</h3>
          <ul className="mt-4 space-y-3">
            {ways.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-sm leading-7">
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand-text" aria-hidden>
                  <Icon className="size-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
          <Button asChild className="mt-6 w-full">
            <Link href="/match-center/upcoming">{t("predict")}</Link>
          </Button>
          <Button asChild variant="outline" className="mt-3 w-full">
            <Link href="/profile/rewards">{t("spend")}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
