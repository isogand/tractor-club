import { useLocale, useTranslations } from "next-intl";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { formatNumber } from "@/src/lib/format";
import { cn } from "@/src/lib/utils";
import type { Standing } from "@/src/types";

/**
 * Mini league table for the home page: ALL teams, scrolls inside a 280px box (max-h-70)
 * with a sticky header, and the club's row highlighted. Rank / team / played / points only.
 */
export function CompactStandings({ standings }: { standings: Standing[] }) {
  const t = useTranslations("table");
  const locale = useLocale();
  const n = (value: number) => formatNumber(value, locale);

  const th = "sticky top-0 z-2 h-12 bg-[#322B25] px-2 py-2 font-medium";

  return (
    <div className="relative max-h-70 overflow-x-auto overflow-y-auto pb-6">
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">{t("caption")}</caption>
        <thead>
          <tr className="border-b border-neutral-700">
            <th scope="col" className={cn(th, "text-center")}>
              <span className="text-neutral-300">{t("rank")}</span>
            </th>
            <th scope="col" className={cn(th, "text-start")}>
              <span className="text-neutral-300">{t("team")}</span>
            </th>
            <th scope="col" className={cn(th, "text-center")}>
              <span className="text-neutral-300">{t("played")}</span>
            </th>
            <th scope="col" className={cn(th, "text-center")}>
              <span className="text-neutral-300">{t("points")}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {standings.map((row) => (
            <tr
              key={row.team.id}
              className={cn(
                "border-b border-neutral-700 last:border-b-0",
                row.isClub && "bg-white/20",
              )}
            >
              <td className="whitespace-nowrap px-2 py-3 text-center">
                <div
                  className={cn(
                    "text-body2",
                    row.isClub && "text-body3 font-bold text-secondary-500",
                  )}
                >
                  {n(row.rank)}
                </div>
              </td>
              <td className="whitespace-nowrap px-2 py-3">
                <div
                  className={cn(
                    "flex max-w-full items-center gap-1 truncate text-body3",
                    row.isClub && "text-body2 font-bold text-secondary-500",
                  )}
                >
                  <ImageWithFallback
                    src={row.team.logo}
                    alt=""
                    width={32}
                    height={32}
                    className="size-8 shrink-0 rounded-full object-contain"
                  />
                  {row.team.name}
                </div>
              </td>
              <td className="whitespace-nowrap px-2 py-3 text-center">
                <span
                  className={cn(
                    "text-body3",
                    row.isClub && "text-body2 font-bold text-secondary-500",
                  )}
                >
                  {n(row.played)}
                </span>
              </td>
              <td className="whitespace-nowrap px-2 py-3 text-center">
                <span
                  className={cn(
                    "text-body3",
                    row.isClub && "text-body2 font-bold text-secondary-500",
                  )}
                >
                  {n(row.points)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
