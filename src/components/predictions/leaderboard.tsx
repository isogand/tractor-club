"use client";

import { Crown, Target, Trophy } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/src/components/ui/button";
import { Skeleton } from "@/src/components/ui/skeleton";
import { Link } from "@/src/i18n/navigation";
import { POINTS } from "@/src/lib/fan/levels";
import { formatNumber } from "@/src/lib/format";
import { useLeaderboard, type BoardRow } from "@/src/lib/queries/predictions";
import { cn } from "@/src/lib/utils";

const medal = [
  "bg-accent text-accent-foreground ring-accent/60",
  "bg-zinc-300 text-zinc-900 ring-zinc-300/60",
  "bg-amber-700 text-white ring-amber-700/60",
] as const;

function Podium({ rows }: { rows: BoardRow[] }) {
  const t = useTranslations("predictions");
  const locale = useLocale();
  return (
    <ol className="grid gap-3 tablet:grid-cols-3">
      {rows.slice(0, 3).map((r, i) => (
        <li
          key={r.rank}
          className={cn(
            "flex items-center gap-4 rounded-2xl border bg-card p-5 tablet:flex-col tablet:text-center",
            i === 0 ? "border-accent tablet:py-8" : "border-border",
            r.you && "ring-2 ring-brand",
          )}
        >
          <span className={cn("grid size-12 shrink-0 place-items-center rounded-full text-lg font-black ring-4", medal[i])}>
            {i === 0 ? <Crown className="size-6" aria-hidden /> : formatNumber(r.rank, locale)}
            <span className="sr-only">{t("rank")} {formatNumber(r.rank, locale)}</span>
          </span>
          <div className="min-w-0 flex-1 tablet:flex-none">
            <p className="truncate text-lg font-black" dir="auto">
              {r.name}
              {r.you && <span className="ms-2 rounded-full bg-brand px-2 py-0.5 align-middle text-xs font-bold text-brand-foreground">{t("you")}</span>}
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground tabular-nums">
              {formatNumber(r.exact, locale)} {t("exact")}
            </p>
          </div>
          <p className="text-3xl font-black tabular-nums text-brand-text">{formatNumber(r.points, locale)}</p>
        </li>
      ))}
    </ol>
  );
}

function Row({ r }: { r: BoardRow }) {
  const t = useTranslations("predictions");
  const locale = useLocale();
  return (
    <li className={cn("grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 px-4 py-3 tablet:grid-cols-[3rem_1fr_7rem_5rem_5rem]", r.you && "bg-brand/10")}>
      <span className="text-center font-bold tabular-nums text-muted-foreground">{formatNumber(r.rank, locale)}</span>
      <span className="truncate font-semibold" dir="auto">
        {r.name}
        {r.you && <span className="ms-2 rounded-full bg-brand px-2 py-0.5 text-xs font-bold text-brand-foreground">{t("you")}</span>}
      </span>
      <span className="hidden text-center text-sm tabular-nums text-muted-foreground tablet:block">{formatNumber(r.exact, locale)}</span>
      <span className="hidden text-center text-sm tabular-nums text-muted-foreground tablet:block">{formatNumber(r.played, locale)}</span>
      <span className="text-end font-black tabular-nums">{formatNumber(r.points, locale)}</span>
    </li>
  );
}

export function Leaderboard() {
  const t = useTranslations("predictions");
  const locale = useLocale();
  const [range, setRange] = useState<"week" | "all">("week");
  const q = useLeaderboard(range);

  const top = q.data?.top ?? [];
  const mine = q.data?.mine;
  const rest = top.slice(3);

  return (
    <div className="grid gap-8 desktop:grid-cols-[1fr_20rem]">
      <div className="min-w-0 space-y-6">
        <div role="group" aria-label={t("rangeLabel")} className="inline-flex rounded-xl border border-border bg-card p-1">
          {(["week", "all"] as const).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={range === k}
              onClick={() => setRange(k)}
              className={cn("h-10 rounded-lg px-5 text-sm font-bold transition-colors", range === k ? "bg-brand text-brand-foreground" : "text-muted-foreground hover:text-foreground")}
            >
              {t(k)}
            </button>
          ))}
        </div>

        {q.isPending && (
          <div className="space-y-3">
            <Skeleton className="h-28 w-full rounded-2xl" />
            <Skeleton className="h-64 w-full rounded-2xl" />
          </div>
        )}

        {q.isError && (
          <div className="rounded-2xl border border-border bg-card p-8 text-center">
            <p className="text-muted-foreground">{t("loadFailed")}</p>
            <Button className="mt-4" variant="outline" onClick={() => q.refetch()}>{t("retry")}</Button>
          </div>
        )}

        {q.data && top.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
            <Trophy className="mx-auto size-10 text-brand-text" strokeWidth={1.5} aria-hidden />
            <p className="mt-3 font-semibold">{t("empty")}</p>
            <Button asChild className="mt-5"><Link href="/match-center/upcoming">{t("emptyCta")}</Link></Button>
          </div>
        )}

        {top.length > 0 && (
          <>
            <Podium rows={top} />
            {rest.length > 0 && (
              <div className="overflow-hidden rounded-2xl border border-border bg-card">
                <div className="hidden grid-cols-[3rem_1fr_7rem_5rem_5rem] gap-3 border-b border-border bg-muted/50 px-4 py-2 text-xs font-bold text-muted-foreground tablet:grid">
                  <span className="text-center">{t("rank")}</span><span>{t("fan")}</span>
                  <span className="text-center">{t("exact")}</span><span className="text-center">{t("played")}</span><span className="text-end">{t("points")}</span>
                </div>
                <ol className="divide-y divide-border">{rest.map((r) => <Row key={r.rank} r={r} />)}</ol>
              </div>
            )}
          </>
        )}
      </div>

      <aside className="space-y-4 desktop:sticky desktop:top-40 desktop:self-start">
        {q.data && (
          <div className="rounded-2xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">{t("yourRank")}</p>
            {mine ? (
              <p className="mt-1 flex items-baseline gap-3">
                <span className="text-4xl font-black tabular-nums text-brand-text">{formatNumber(mine.rank, locale)}</span>
                <span className="text-sm text-muted-foreground tabular-nums">{formatNumber(mine.points, locale)} {t("points")} · {t("total", { count: formatNumber(q.data.total, locale) })}</span>
              </p>
            ) : (
              <p className="mt-1 text-sm leading-7">{t("notRanked")}</p>
            )}
          </div>
        )}

        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 font-black"><Target className="size-5 text-brand-text" aria-hidden />{t("howTitle")}</h2>
          <ul className="mt-3 space-y-2 text-sm leading-7">
            <li>{t("howExact", { points: formatNumber(POINTS.predictionExact, locale) })}</li>
            <li>{t("howOutcome", { points: formatNumber(POINTS.predictionOutcome, locale) })}</li>
            <li>{t("howPlaced", { points: formatNumber(POINTS.predictionPlaced, locale) })}</li>
          </ul>
          <Button asChild className="mt-4 w-full"><Link href="/match-center/upcoming">{t("emptyCta")}</Link></Button>
        </div>
      </aside>
    </div>
  );
}
