"use client";

import { ArrowDown, ArrowUp, ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Fragment, useMemo, useState } from "react";
import { ImageWithFallback } from "@/components/shared/image-with-fallback";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { HeadToHead, Standing } from "@/types";
import { FormBadges } from "./form-badges";

interface LeagueTableProps {
  standings: Standing[];
  /**
   * "full": all columns (columns collapse on mobile).
   * "compact": rank / team / played / points on a dark background; shows the top `limit` rows
   * plus the club row, with no inner scrolling.
   */
  variant?: "full" | "compact";
  limit?: number;
  /** Head-to-head record vs the club, keyed by team id. Enables the "Match info" expander. */
  headToHead?: Record<string, HeadToHead>;
}

export function LeagueTable({ standings, variant = "full", limit = 7, headToHead }: LeagueTableProps) {
  const t = useTranslations("table");
  const locale = useLocale();
  const [openId, setOpenId] = useState<string | null>(null);
  const compact = variant === "compact";
  const n = (value: number) => formatNumber(value, locale);

  const rows = useMemo(() => {
    if (!compact) return standings;
    const top = standings.slice(0, limit);
    const club = standings.find((s) => s.isClub);
    return club && !top.includes(club) ? [...top, club] : top;
  }, [standings, compact, limit]);

  const th = "px-3 py-3 text-center font-medium";
  const hideOnMobile = compact ? "hidden" : "hidden tablet:table-cell";
  const columns = compact ? 4 : 10;

  return (
    <div className="overflow-x-auto">
      <table className={cn("w-full border-collapse text-sm tabular-nums", compact && "text-white")}>
        <caption className="sr-only">{t("caption")}</caption>
        <thead className={compact ? "text-white/70" : "text-muted-foreground"}>
          <tr>
            <th scope="col" className={th}>{t("rank")}</th>
            <th scope="col" className={cn(th, "text-start")}>{t("team")}</th>
            <th scope="col" className={th}>{t("played")}</th>
            <th scope="col" className={cn(th, hideOnMobile)}>{t("won")}</th>
            <th scope="col" className={cn(th, hideOnMobile)}>{t("drawn")}</th>
            <th scope="col" className={cn(th, hideOnMobile)}>{t("lost")}</th>
            <th scope="col" className={cn(th, hideOnMobile)}>{t("goals")}</th>
            <th scope="col" className={cn(th, hideOnMobile)}>{t("gd")}</th>
            <th scope="col" className={th}>{t("points")}</th>
            <th scope="col" className={cn(th, hideOnMobile)}>{t("latest")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const detail = headToHead?.[row.team.id];
            const open = openId === row.team.id;
            const toggle = () => setOpenId(open ? null : row.team.id);
            return (
              <Fragment key={row.team.id}>
                <tr
                  className={cn(
                    "border-t",
                    compact ? "border-white/10" : "border-border",
                    row.isClub && "bg-brand font-semibold text-brand-foreground",
                  )}
                >
                  <td className="px-3 py-3 text-center">
                    <span className="inline-flex items-center gap-1">
                      {n(row.rank)}
                      {row.rankChange === "up" && (
                        <>
                          <ArrowUp className="size-3 text-win" aria-hidden />
                          <span className="sr-only">{t("up")}</span>
                        </>
                      )}
                      {row.rankChange === "down" && (
                        <>
                          <ArrowDown className="size-3 text-loss" aria-hidden />
                          <span className="sr-only">{t("down")}</span>
                        </>
                      )}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    {detail && !compact ? (
                      <button type="button" onClick={toggle} aria-expanded={open} className="flex items-center gap-3 text-start">
                        <TeamCell name={row.team.name} logo={row.team.logo} />
                      </button>
                    ) : (
                      <div className="flex items-center gap-3">
                        <TeamCell name={row.team.name} logo={row.team.logo} />
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-3 text-center">{n(row.played)}</td>
                  <td className={cn("px-3 py-3 text-center", hideOnMobile)}>{n(row.won)}</td>
                  <td className={cn("px-3 py-3 text-center", hideOnMobile)}>{n(row.drawn)}</td>
                  <td className={cn("px-3 py-3 text-center", hideOnMobile)}>{n(row.lost)}</td>
                  <td className={cn("px-3 py-3 text-center", hideOnMobile)}>
                    {n(row.goalsFor)} - {n(row.goalsAgainst)}
                  </td>
                  <td className={cn("px-3 py-3 text-center", hideOnMobile)}>{n(row.goalDiff)}</td>
                  <td className="px-3 py-3 text-center font-bold">{n(row.points)}</td>
                  <td className={cn("px-3 py-3 text-center", hideOnMobile)}>
                    {row.isClub && row.form ? (
                      <div className="flex justify-center">
                        <FormBadges form={row.form} />
                      </div>
                    ) : detail ? (
                      <button
                        type="button"
                        onClick={toggle}
                        aria-expanded={open}
                        className="inline-flex items-center gap-1 text-brand-text hover:underline"
                      >
                        {t("matchInfo")}
                        <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
                      </button>
                    ) : null}
                  </td>
                </tr>

                {open && detail && (
                  <tr className="bg-muted/50">
                    <td colSpan={columns} className="px-4 py-4">
                      <dl className="flex flex-wrap gap-8">
                        {(["played", "won", "drawn", "lost"] as const).map((key) => (
                          <div key={key}>
                            <dt className="text-xs text-muted-foreground">{t(`h2h.${key}`)}</dt>
                            <dd className="text-lg font-bold">{n(detail[key])}</dd>
                          </div>
                        ))}
                      </dl>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function TeamCell({ name, logo }: { name: string; logo: string }) {
  return (
    <>
      <ImageWithFallback src={logo} alt="" width={28} height={28} className="size-7 shrink-0 rounded-full object-contain" />
      <span>{name}</span>
    </>
  );
}
