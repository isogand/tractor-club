"use client";

import { CalendarDays, ChevronDown, Check } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { usePathname, useRouter } from "@/src/i18n/navigation";
import { cn } from "@/src/lib/utils";
import type { League } from "@/src/types";

function Field({
  label,
  value,
  onChange,
  options,
  icon,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  icon: React.ReactNode;
  className?: string;
}) {
  const selectedOption = options.find((option) => option.value === value);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={label}
        className={cn(
          "flex h-9 w-full min-w-0 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-foreground/5",
          className,
        )}
      >
        <span className="flex shrink-0 items-center justify-center text-foreground">
          {icon}
        </span>

        <span className="min-w-0 flex-1 truncate text-start">
          {selectedOption?.label ?? label}
        </span>

        <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="start"
        side="bottom"
        sideOffset={4}
        className="w-(--anchor-width) min-w-0 max-w-[calc(100vw-2rem)]"
      >
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
          {options.map((option) => (
            <DropdownMenuRadioItem
              key={option.value}
              value={option.value}
              className="min-h-10 cursor-pointer gap-2 px-3 py-2"
            >
              <span className="min-w-0 flex-1 truncate">{option.label}</span>

              {value === option.value && (
                <Check className="size-4 shrink-0 text-primary" />
              )}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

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
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  function update(key: "league" | "season", value: string) {
    const qs = new URLSearchParams({
      league,
      season,
      [key]: value,
    });

    router.replace(`${pathname}?${qs.toString()}`, {
      scroll: false,
    });
  }

  const digits = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-GB", {
    useGrouping: false,
  });

  const seasonLabel = (value: string) => {
    if (locale !== "fa") return value;

    return value
      .split("-")
      .map((year) => digits.format(Number(year) - 621))
      .join("-");
  };

  const current = leagues.find((l) => l.slug === league);

  return (
    <div className="flex w-full flex-col gap-2 pb-3 tablet:w-auto tablet:flex-row tablet:gap-3 tablet:pb-0">
      <Field
        label={t("league")}
        value={league}
        onChange={(value) => update("league", value)}
        options={leagues.map((l) => ({
          value: l.slug,
          label: l.name,
        }))}
        className="tablet:w-52"
        icon={
          current ? (
            <ImageWithFallback
              src={current.logo}
              alt=""
              width={20}
              height={20}
              className="size-5 object-contain"
            />
          ) : null
        }
      />

      <Field
        label={t("season")}
        value={season}
        onChange={(value) => update("season", value)}
        options={seasons.map((s) => ({
          value: s,
          label: seasonLabel(s),
        }))}
        className="tablet:w-40"
        icon={<CalendarDays className="size-4" />}
      />
    </div>
  );
}
