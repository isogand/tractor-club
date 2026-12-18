"use client";

import { Ruler } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/src/components/ui/sheet";
import { formatNumber } from "@/src/lib/format";
import { SIZE_GUIDE } from "@/src/lib/shop/size-guide";

/** "Size guide" link that opens a panel with the measurement table. */
export function SizeGuide({ current }: { current?: string | null }) {
  const t = useTranslations("shop.sizeGuide");
  const locale = useLocale();
  const n = (value: number) => formatNumber(value, locale);

  return (
    <Sheet>
      <SheetTrigger
        type="button"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-text hover:underline"
      >
        <Ruler className="size-4" aria-hidden />
        {t("open")}
      </SheetTrigger>
      <SheetContent side={locale === "fa" ? "left" : "right"}>
        <SheetHeader>
          <SheetTitle>{t("title")}</SheetTitle>
          <SheetDescription>{t("how")}</SheetDescription>
        </SheetHeader>

        <div className="px-4 pb-6">
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-center text-sm">
              <thead className="bg-muted text-xs text-muted-foreground">
                <tr>
                  <th className="p-3 font-bold">{t("size")}</th>
                  <th className="p-3 font-bold">{t("chest")}</th>
                  <th className="p-3 font-bold">{t("length")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {SIZE_GUIDE.map((row) => (
                  <tr
                    key={row.size}
                    className={row.size === current ? "bg-brand/10 font-bold" : undefined}
                  >
                    <td className="p-3 font-bold">{row.size}</td>
                    <td className="p-3 tabular-nums">{n(row.chest)}</td>
                    <td className="p-3 tabular-nums">{n(row.length)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs leading-6 text-muted-foreground">{t("note")}</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
