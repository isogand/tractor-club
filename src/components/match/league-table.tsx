"use client";

import { ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";

import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { formatNumber } from "@/src/lib/format";
import { cn } from "@/src/lib/utils";

import type { HeadToHead, Standing } from "@/src/types";
import { FormBadges } from "./form-badges";

interface LeagueTableProps {
  standings: Standing[];
  variant?: "full" | "compact";
  limit?: number;
  headToHead?: Record<string, HeadToHead>;
  active?: boolean;
  clubTeamId?: string;
  clubTeamName?: string;
}

function normalizeTeamName(name: string) {
  return name
    .trim()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\s+/g, " ")
    .toLocaleLowerCase();
}

export function LeagueTable({
  standings,
  variant = "full",
  limit = 7,
  headToHead,
  active = true,
  clubTeamId,
  clubTeamName = "تراکتور",
}: LeagueTableProps) {
  const t = useTranslations("table");
  const locale = useLocale();

  const [openId, setOpenId] = useState<string | null>(null);
  const clubRowRef = useRef<HTMLTableRowElement>(null);

  const compact = variant === "compact";
  const n = (value: number) => formatNumber(value, locale);

  const rows = useMemo(() => {
    if (!compact) return standings;
    return standings.slice(0, limit);
  }, [standings, compact, limit]);

  const normalizedClubName = normalizeTeamName(clubTeamName);

  const clubRow = rows.find((row) => {
    if (clubTeamId) {
      return String(row.team.id) === clubTeamId;
    }

    const name = normalizeTeamName(row.team.name);

    return (
      name === normalizedClubName ||
      name.includes(normalizedClubName) ||
      name.includes("تراکتور") ||
      name.includes("tractor")
    );
  });

  useEffect(() => {
    if (!active || !compact || !clubRow) return;

    const row = clubRowRef.current;
    const container = row?.closest<HTMLElement>(".league-table-scroll");

    if (!row || !container) return;

    const frame = requestAnimationFrame(() => {
      const containerRect = container.getBoundingClientRect();
      const rowRect = row.getBoundingClientRect();

      const rowPosition = rowRect.top - containerRect.top + container.scrollTop;

      const target =
        rowPosition - (container.clientHeight - row.offsetHeight) / 2;

      container.scrollTo({
        top: Math.max(0, target),
        behavior: "smooth",
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [active, compact, clubRow, standings]);

  const th = cn(
    "whitespace-nowrap px-2 text-center text-xs font-medium",
    compact ? "text-white/65" : "text-muted-foreground",
  );

  const hideOnMobile = compact ? "hidden" : "hidden tablet:table-cell";

  const columns = compact ? 4 : 10;

  return (
    <div className="w-full overflow-x-auto">
      <table
        className={cn(
          "w-full border-collapse text-sm tabular-nums",
          compact && "min-w-0 text-white",
        )}
      >
        <caption className="sr-only">{t("caption")}</caption>

        <thead className="bg-black/20 text-white/65">
          <tr className="h-[44px]">
            <th scope="col" className={th}>
              {t("rank")}
            </th>

            <th scope="col" className={cn(th, "text-start")}>
              {t("team")}
            </th>

            <th scope="col" className={th}>
              {t("played")}
            </th>

            <th scope="col" className={cn(th, hideOnMobile)}>
              {t("won")}
            </th>

            <th scope="col" className={cn(th, hideOnMobile)}>
              {t("drawn")}
            </th>

            <th scope="col" className={cn(th, hideOnMobile)}>
              {t("lost")}
            </th>

            <th scope="col" className={cn(th, hideOnMobile)}>
              {t("goals")}
            </th>

            <th scope="col" className={cn(th, hideOnMobile)}>
              {t("gd")}
            </th>

            <th scope="col" className={th}>
              {t("points")}
            </th>

            <th scope="col" className={cn(th, hideOnMobile)}>
              {t("latest")}
            </th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row) => {
            const detail = headToHead?.[row.team.id];
            const open = openId === row.team.id;
            const isClub = row.isClub;

            const isScrollTarget = clubTeamId
              ? String(row.team.id) === clubTeamId
              : clubRow?.team.id === row.team.id;

            const toggle = () => {
              setOpenId(open ? null : row.team.id);
            };

            return (
              <Fragment key={row.team.id}>
                <tr
                  ref={isScrollTarget ? clubRowRef : undefined}
                  className={cn(
                    "border-t transition-colors",
                    compact
                      ? "h-[57px] border-white/[0.08] bg-[#17251a]/35 hover:bg-white/[0.07]"
                      : "h-[42px] border-border",
                  )}
                >
                  {/* Rank */}
                  <td className="px-2 py-2 text-center">{n(row.rank)}</td>

                  {/* Team */}
                  <td className="px-2 py-2">
                    {detail && !compact ? (
                      <button
                        type="button"
                        onClick={toggle}
                        aria-expanded={open}
                        className="
                          flex items-center gap-2
                          whitespace-nowrap text-start
                        "
                      >
                        <TeamCell name={row.team.name} logo={row.team.logo} />
                      </button>
                    ) : (
                      <div
                        className="
                        flex items-center gap-2
                        whitespace-nowrap
                      "
                      >
                        <TeamCell name={row.team.name} logo={row.team.logo} />
                      </div>
                    )}
                  </td>

                  {/* Played */}
                  <td className="px-2 py-2 text-center">{n(row.played)}</td>

                  {/* Won */}
                  <td className={cn("px-2 py-2 text-center", hideOnMobile)}>
                    {n(row.won)}
                  </td>

                  {/* Drawn */}
                  <td className={cn("px-2 py-2 text-center", hideOnMobile)}>
                    {n(row.drawn)}
                  </td>

                  {/* Lost */}
                  <td className={cn("px-2 py-2 text-center", hideOnMobile)}>
                    {n(row.lost)}
                  </td>

                  {/* Goals */}
                  <td className={cn("px-2 py-2 text-center", hideOnMobile)}>
                    {n(row.goalsFor)} - {n(row.goalsAgainst)}
                  </td>

                  {/* Goal difference */}
                  <td className={cn("px-2 py-2 text-center", hideOnMobile)}>
                    {n(row.goalDiff)}
                  </td>

                  {/* Points */}
                  <td
                    className="
                    px-2 py-2 text-center font-bold
                  "
                  >
                    {n(row.points)}
                  </td>

                  {/* Latest form */}
                  <td className={cn("px-2 py-2 text-center", hideOnMobile)}>
                    {isClub && row.form ? (
                      <div className="flex justify-center">
                        <FormBadges form={row.form} />
                      </div>
                    ) : detail ? (
                      <button
                        type="button"
                        onClick={toggle}
                        aria-expanded={open}
                        className="
                          inline-flex items-center gap-1
                          text-brand-text hover:underline
                        "
                      >
                        {t("matchInfo")}

                        <ChevronDown
                          className={cn(
                            "size-4 transition-transform",
                            open && "rotate-180",
                          )}
                          aria-hidden
                        />
                      </button>
                    ) : null}
                  </td>
                </tr>

                {/* Head to head details */}
                {open && detail && (
                  <tr className="bg-black/20">
                    <td colSpan={columns} className="px-4 py-4">
                      <dl className="flex flex-wrap gap-8">
                        {(["played", "won", "drawn", "lost"] as const).map(
                          (key) => (
                            <div key={key}>
                              <dt
                                className="
                              text-xs text-white/60
                            "
                              >
                                {t(`h2h.${key}`)}
                              </dt>

                              <dd
                                className="
                              text-lg font-bold
                            "
                              >
                                {n(detail[key])}
                              </dd>
                            </div>
                          ),
                        )}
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
      <ImageWithFallback
        src={logo}
        alt=""
        width={26}
        height={26}
        sizes="26px"
        className="
          size-[26px] shrink-0
          object-contain
        "
      />

      <span>{name}</span>
    </>
  );
}
