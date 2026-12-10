export interface Country {
  /** Lower-case ISO 3166-1 alpha-2 → /public/flags/<code>.svg */
  code: string;
  /** Dial code without "+" */
  dial: string;
}

export const countries: Country[] = [
  { code: "ir", dial: "98" },
  { code: "af", dial: "93" },
  { code: "iq", dial: "964" },
  { code: "tr", dial: "90" },
  { code: "az", dial: "994" },
  { code: "ae", dial: "971" },
];

const PERSIAN = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC = "٠١٢٣٤٥٦٧٨٩";

/** "۰۹۰۱" / "٠٩٠١" -> "0901" */
export function toLatinDigits(value: string) {
  return value.replace(/[۰-۹٠-٩]/g, (digit) => {
    const index = PERSIAN.indexOf(digit);
    return String(index >= 0 ? index : ARABIC.indexOf(digit));
  });
}

/** Keeps only the digits and drops leading zeros: "۰۹۰۱ ۳۵۳" -> "901353" */
export function normalizeLocalNumber(input: string) {
  return toLatinDigits(input).replace(/\D/g, "").replace(/^0+/, "");
}

export function isValidPhone(country: Country, local: string) {
  if (country.code === "ir") return /^9\d{9}$/.test(local);
  return local.length >= 6 && local.length <= 12;
}

/** 114 -> "1:54" (Persian digits in fa) */
export function formatClock(totalSeconds: number, locale: string) {
  const tag = locale === "fa" ? "fa-IR" : "en-GB";
  const minutes = new Intl.NumberFormat(tag, { useGrouping: false }).format(
    Math.floor(totalSeconds / 60),
  );
  const seconds = new Intl.NumberFormat(tag, {
    useGrouping: false,
    minimumIntegerDigits: 2,
  }).format(totalSeconds % 60);
  return `${minutes}:${seconds}`;
}
