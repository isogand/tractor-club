import { siteConfig } from "@/config/site";

// Persian (Jalali) calendar for fa, British English for en.
const calendar = (locale: string) => (locale === "fa" ? "fa-IR-u-ca-persian" : "en-GB");
const numbers = (locale: string) => (locale === "fa" ? "fa-IR" : "en-GB");

/** "17 hours ago" / "۱۷ ساعت پیش": correct plurals, no "1 hours ago". */
export function formatRelativeTime(date: string | Date, locale: string, now: number = Date.now()) {
  const rtf = new Intl.RelativeTimeFormat(numbers(locale), { numeric: "auto" });
  const diffSec = (new Date(date).getTime() - now) / 1000;
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31_536_000],
    ["month", 2_592_000],
    ["week", 604_800],
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
  ];
  for (const [unit, seconds] of units) {
    if (Math.abs(diffSec) >= seconds) return rtf.format(Math.round(diffSec / seconds), unit);
  }
  return rtf.format(0, "second");
}

export function formatDate(
  date: string | Date,
  locale: string,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" },
) {
  return new Intl.DateTimeFormat(calendar(locale), {
    timeZone: siteConfig.timeZone,
    ...options,
  }).format(new Date(date));
}

/** Kick-off time in Tehran time; English also shows the zone (e.g. "GMT+3:30"). */
export function formatTime(date: string | Date, locale: string) {
  return new Intl.DateTimeFormat(calendar(locale), {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: siteConfig.timeZone,
    ...(locale === "en" ? { timeZoneName: "short" as const } : {}),
  }).format(new Date(date));
}

export function formatMonthYear(date: string | Date, locale: string) {
  return formatDate(date, locale, { month: "long", year: "numeric" });
}

export function formatNumber(value: number, locale: string, compact = false) {
  return new Intl.NumberFormat(
    numbers(locale),
    compact ? { notation: "compact", maximumFractionDigits: 1 } : undefined,
  ).format(value);
}
