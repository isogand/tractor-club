// Persian-calendar conversion with the browser/Node Intl data (no extra package).
const formatter = new Intl.DateTimeFormat("en-US-u-ca-persian", {
  year: "numeric",
  month: "numeric",
  day: "numeric",
  timeZone: "UTC",
});

export interface Jalali {
  jy: number;
  jm: number;
  jd: number;
}

const key = ({ jy, jm, jd }: Jalali) => jy * 10000 + jm * 100 + jd;

export function toJalali(date: Date): Jalali {
  const parts = formatter.formatToParts(date);
  const get = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);
  return { jy: get("year"), jm: get("month"), jd: get("day") };
}

/** Gregorian Date (UTC midnight) of a Persian date, or null when that date does not exist. */
export function jalaliToDate(value: Jalali): Date | null {
  const { jy, jm, jd } = value;
  if (jy < 1 || jm < 1 || jm > 12 || jd < 1 || jd > 31) return null;

  // Farvardin 1st falls on ~21 March; the first 6 months have 31 days, the next 5 have 30
  const before = jm <= 7 ? (jm - 1) * 31 : 186 + (jm - 7) * 30;
  const date = new Date(Date.UTC(jy + 621, 2, 21 + before + jd - 1));
  const target = key(value);

  for (let i = 0; i < 8; i++) {
    const current = key(toJalali(date));
    if (current === target) return date;
    date.setUTCDate(date.getUTCDate() + (current < target ? 1 : -1));
  }
  return null;
}

export const isoDate = (date: Date) => date.toISOString().slice(0, 10);

/** "1405/09/04" -> {1405, 9, 4} */
export function parseJalali(text: string): Jalali | null {
  const match = /^(\d{4})\/(\d{2})\/(\d{2})$/.exec(text);
  if (!match) return null;
  return { jy: Number(match[1]), jm: Number(match[2]), jd: Number(match[3]) };
}

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/** Persian digits for fa, unchanged otherwise */
export function localizeDigits(value: string, locale: string) {
  return locale === "fa"
    ? value.replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)])
    : value;
}