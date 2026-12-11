/** 2289 -> "00:38:09" (long) or "38:09" (short). Persian digits in fa. */
export function formatDuration(total: number, locale: string, long = true) {
  const nf = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-GB", {
    minimumIntegerDigits: 2,
    useGrouping: false,
  });
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = Math.floor(total % 60);

  return long
    ? `${nf.format(hours)}:${nf.format(minutes)}:${nf.format(seconds)}`
    : `${nf.format(hours * 60 + minutes)}:${nf.format(seconds)}`;
}
