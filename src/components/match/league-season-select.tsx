"use client";

import { useTranslations } from "next-intl";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePathname, useRouter } from "@/src/i18n/navigation";
import type { League } from "@/src/types";

/** League + season pickers. State lives in the URL (?league=&season=) so the table is shareable and server-rendered. */
export function LeagueSeasonSelect({
  leagues,
  seasons,
  league,
  season,
}: {
  leagues: League[];
  seasons: string[];
  league: string;
  season: string;
}) {
  const t = useTranslations("table");
  const router = useRouter();
  const pathname = usePathname();

  function update(key: "league" | "season", value: string) {
    const qs = new URLSearchParams({ league, season, [key]: value });
    router.replace(`${pathname}?${qs.toString()}`, { scroll: false });
  }

  return (
    <div className="flex flex-wrap gap-3">
      {/* <Select value={league} onValueChange={(v) => update("league", v)}>
        <SelectTrigger aria-label={t("league")} className="h-11 w-56">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {leagues.map((l) => (
            <SelectItem key={l.slug} value={l.slug}>
              {l.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={season} onValueChange={(v) => update("season", v)}>
        <SelectTrigger aria-label={t("season")} className="h-11 w-36">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {seasons.map((s) => (
            <SelectItem key={s} value={s}>
              {s}
            </SelectItem>
          ))}
        </SelectContent>
      </Select> */}
    </div>
  );
}
