import type { AppLocale, Localized } from "@/src/types/match-center";

const TIME_ZONE = "Asia/Tehran";

export function toAppLocale(locale: string): AppLocale {
  return locale === "fa" ? "fa" : "en";
}

export function pick(text: Localized, locale: AppLocale): string {
  return text[locale];
}

const numberLocale = (l: AppLocale) => (l === "fa" ? "fa-IR" : "en-GB");
const calendarLocale = (l: AppLocale) => (l === "fa" ? "fa-IR-u-ca-persian" : "en-GB");

export function formatNumber(value: number, locale: AppLocale): string {
  return new Intl.NumberFormat(numberLocale(locale), { useGrouping: false }).format(value);
}

export function formatTime(iso: string, locale: AppLocale): string {
  return new Intl.DateTimeFormat(numberLocale(locale), {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

/** 1405/09/21 in Persian, 12/12/2026 in English. */
export function formatShortDate(iso: string, locale: AppLocale): string {
  return new Intl.DateTimeFormat(calendarLocale(locale), {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

/** Monday 16 Azar / Monday 7 December. */
export function formatLongDate(iso: string, locale: AppLocale): string {
  return new Intl.DateTimeFormat(calendarLocale(locale), {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

function monthKey(iso: string, locale: AppLocale): string {
  const parts = new Intl.DateTimeFormat(
    locale === "fa" ? "fa-IR-u-ca-persian-nu-latn" : "en-GB-u-nu-latn",
    { year: "numeric", month: "numeric", timeZone: TIME_ZONE },
  ).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month").padStart(2, "0")}`;
}

function monthLabel(iso: string, locale: AppLocale): string {
  const parts = new Intl.DateTimeFormat(calendarLocale(locale), {
    month: "long",
    year: "numeric",
    timeZone: TIME_ZONE,
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  // Month first, then year, in both languages (the RTL layout puts the month on the right).
  return `${get("month")} ${get("year")}`;
}

export interface MonthGroup<T> {
  key: string;
  label: string;
  items: T[];
}

/** Keeps the incoming order; a new group starts whenever the month changes. */
export function groupByMonth<T extends { kickoff: string }>(
  items: T[],
  locale: AppLocale,
): MonthGroup<T>[] {
  const groups: MonthGroup<T>[] = [];
  for (const item of items) {
    const key = monthKey(item.kickoff, locale);
    const last = groups[groups.length - 1];
    if (last && last.key === key) {
      last.items.push(item);
    } else {
      groups.push({ key, label: monthLabel(item.kickoff, locale), items: [item] });
    }
  }
  return groups;
}

/** "2026-2027" -> "1405-1406" (fa) or "2026/27" (en). */
export function seasonLabel(slug: string, locale: AppLocale): string {
  const [startRaw, endRaw] = slug.split("-");
  const start = Number(startRaw);
  const end = Number(endRaw);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return slug;
  if (locale === "fa") {
    return `${formatNumber(start - 621, locale)}-${formatNumber(end - 621, locale)}`;
  }
  return `${start}/${String(end).slice(-2)}`;
}
