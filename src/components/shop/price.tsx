import { useLocale, useTranslations } from "next-intl";
import { formatToman } from "@/src/lib/shop/constants";
import { cn } from "@/src/lib/utils";

/** A price in Toman: "۱٬۸۵۰٬۰۰۰ تومان" */
export function Price({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const locale = useLocale();
  const t = useTranslations("shop");

  return (
    <span className={cn("tabular-nums", className)}>
      {formatToman(value, locale)}{" "}
      <span className="text-[0.7em] font-normal opacity-70">{t("toman")}</span>
    </span>
  );
}
