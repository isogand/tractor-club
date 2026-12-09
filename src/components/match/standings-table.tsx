"use client";

import { ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Fragment, useState } from "react";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { formatNumber } from "@/src/lib/format";
import { cn } from "@/src/lib/utils";
import type { HeadToHead, Standing } from "@/src/types";
import { FormBadges } from "./form-badges";
import { HeadToHeadPanel } from "./head-to-head-panel";

function RankMarker({ change }: { change?: Standing["rankChange"] }) {
  return (
    <span aria-hidden className="flex w-2.5 items-center justify-center">
      {change === "up" ? (
        <span className="border-x-4 border-b-7 border-x-transparent border-b-win" />
      ) : change === "down" ? (
        <span className="border-x-4 border-t-7 border-x-transparent border-t-loss" />
      ) : (
        <span className="size-1.5 rounded-full bg-current opacity-30" />
      )}
    </span>
  );
}

/**
 * Full league table (Match Center → tables). The club's row is red with its last five results;
 * every other team opens a "match info" panel with the two league meetings against the club.
 */
export function StandingsTable({
  standings,
  headToHead = {},
}: {
  standings: Standing[];
  headToHead?: Record<string, HeadToHead>;
}) {
  const t = useTranslations("table");
  const tm = useTranslations("matchCenter");
  const locale = useLocale();
  const [openId, setOpenId] = useState<string | null>(null);

  const n = (value: number) => formatNumber(value, locale);
  const COLUMNS = 10;

  const th =
    "whitespace-nowrap px-1.5 py-3 text-center font-medium tablet:px-3 tablet:py-3.5";
  const td = "px-1.5 py-2 text-center tablet:px-3";
  const desktopOnly = "hidden tablet:table-cell";

  return (
    <div className="w-full max-w-full overflow-x-auto rounded-lg border border-border bg-card text-card-foreground">
      <table className="w-full min-w-[680px] border-collapse text-xs tabular-nums tablet:text-[15px]">
        <caption className="sr-only">{t("caption")}</caption>

        <thead>
          <tr>
            <th scope="col" className={cn(th, "first:rounded-ss-lg")}>
              {t("rank")}
            </th>
            <th scope="col" className={cn(th, "text-start")}>
              {t("team")}
            </th>
            <th scope="col" className={th}>
              {t("played")}
            </th>
            <th scope="col" className={th}>
              {t("won")}
            </th>
            <th scope="col" className={th}>
              {t("drawn")}
            </th>
            <th scope="col" className={th}>
              {t("lost")}
            </th>
            <th scope="col" className={th}>
              <span className="tablet:hidden">{tm("columns.goalsShort")}</span>
              <span className="hidden tablet:inline">
                {tm("columns.goals")}
              </span>
            </th>
            <th scope="col" className={th}>
              <span className="tablet:hidden">{tm("columns.gdShort")}</span>
              <span className="hidden tablet:inline">{t("gd")}</span>
            </th>
            <th scope="col" className={th}>
              {t("points")}
            </th>
            <th scope="col" className={cn(th, desktopOnly, "rounded-se-lg")}>
              {tm("columns.latest")}
            </th>
          </tr>
        </thead>

        <tbody className="[&>tr:last-child>td:first-child]:rounded-es-lg [&>tr:last-child>td:last-child]:rounded-ee-lg">
          {standings.map((row) => {
            const id = row.team.id;
            const detail = row.isClub ? undefined : headToHead[id];
            const open = openId === id;
            const toggle = () => setOpenId(open ? null : id);

            const team = (
              <>
                <ImageWithFallback
                  src={row.team.logo}
                  alt=""
                  width={32}
                  height={32}
                  className="size-6 shrink-0 object-contain tablet:size-8"
                />
                <span>{row.team.name}</span>
              </>
            );

            return (
              <Fragment key={id}>
                <tr
                  className={cn(
                    "h-12 transition-colors tablet:h-14",
                    row.isClub
                      ? "bg-brand font-bold text-brand-foreground"
                      : "odd:bg-muted/60",
                  )}
                >
                  <td className={td}>
                    <span className="inline-flex items-center justify-center gap-1.5">
                      <span>{n(row.rank)}</span>
                      <RankMarker change={row.rankChange} />
                      {row.rankChange && (
                        <span className="sr-only">
                          {t(row.rankChange === "up" ? "rankUp" : "rankDown")}
                        </span>
                      )}
                    </span>
                  </td>

                  <td className="px-1.5 py-2 tablet:px-3">
                    {detail ? (
                      <button
                        type="button"
                        onClick={toggle}
                        aria-expanded={open}
                        aria-controls={open ? `h2h-${id}` : undefined}
                        className="flex items-center gap-2 whitespace-nowrap text-start"
                      >
                        {team}
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        {team}
                      </div>
                    )}
                  </td>

                  <td className={td}>{n(row.played)}</td>
                  <td className={td}>{n(row.won)}</td>
                  <td className={td}>{n(row.drawn)}</td>
                  <td className={td}>{n(row.lost)}</td>
                  <td className={td}>
                    <span dir="ltr">
                      {n(row.goalsFor)} - {n(row.goalsAgainst)}
                    </span>
                  </td>
                  <td className={td}>
                    <span dir="ltr">{n(row.goalDiff)}</span>
                  </td>
                  <td className={td}>{n(row.points)}</td>

                  <td className={cn(td, desktopOnly)}>
                    {row.isClub && row.form ? (
                      <div className="flex justify-center">
                        <FormBadges form={row.form} matches={row.formMatches} />
                      </div>
                    ) : detail ? (
                      <button
                        type="button"
                        onClick={toggle}
                        aria-expanded={open}
                        aria-controls={open ? `h2h-${id}` : undefined}
                        className="inline-flex items-center gap-1 text-brand-text hover:underline"
                      >
                        {tm("matchInfo")}
                        <ChevronDown
                          aria-hidden
                          className={cn(
                            "size-4 transition-transform",
                            open && "rotate-180",
                          )}
                        />
                      </button>
                    ) : null}
                  </td>
                </tr>

                {open && detail && (
                  <tr id={`h2h-${id}`}>
                    <td
                      colSpan={COLUMNS}
                      className="border-y border-brand/20 bg-brand/5 p-3 tablet:p-4"
                    >
                      <HeadToHeadPanel detail={detail} opponent={row.team} />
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
