import { useLocale } from "next-intl";
import { formatRelativeTime } from "@/src/lib/format";

/** "17 hours ago" in the current locale. The server and client clocks differ slightly, hence suppressHydrationWarning. */
export function RelativeTime({
  date,
  className,
}: {
  date: string | Date;
  className?: string;
}) {
  const locale = useLocale();
  return (
    <time
      dateTime={new Date(date).toISOString()}
      suppressHydrationWarning
      className={className}
    >
      {formatRelativeTime(date, locale)}
    </time>
  );
}
