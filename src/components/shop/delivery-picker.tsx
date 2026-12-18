"use client";

import { Clock, Truck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo } from "react";
import { formatDate } from "@/src/lib/format";
import { DELIVERY_SLOTS, deliveryDays } from "@/src/lib/shop/delivery";
import { cn } from "@/src/lib/utils";
import { Price } from "./price";

/** "Choose delivery time": the next seven delivery days as cards, then a time window. */
export function DeliveryPicker({
  date,
  slot,
  onChange,
  baseShipping,
}: {
  date: string | null;
  slot: string | null;
  onChange: (date: string, slot: string) => void;
  baseShipping: number;
}) {
  const t = useTranslations("shop.delivery");
  const locale = useLocale();
  const days = useMemo(() => deliveryDays(), []);
  const at = (d: string) => new Date(`${d}T12:00:00+03:30`);

  return (
    <section aria-labelledby="delivery-title" className="rounded-2xl border border-border bg-card p-5 text-card-foreground tablet:p-6">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-brand/15 text-brand-text"><Truck className="size-5" aria-hidden /></span>
        <div>
          <h2 id="delivery-title" className="text-lg font-black">{t("title")}</h2>
          <p className="text-xs text-muted-foreground">{t("hint")}</p>
        </div>
      </div>

      <div role="radiogroup" aria-label={t("day")} className="mt-5 flex gap-2.5 overflow-x-auto pb-2">
        {days.map((d) => {
          const on = d === date;
          return (
            <button key={d} type="button" role="radio" aria-checked={on} onClick={() => onChange(d, slot ?? DELIVERY_SLOTS[0].id)}
              className={cn("flex w-24 shrink-0 flex-col items-center rounded-xl border-2 px-2 py-3 transition-colors", on ? "border-brand bg-brand/10" : "border-border hover:border-foreground/30")}>
              <span className="text-xs text-muted-foreground">{formatDate(at(d), locale, { weekday: "long" })}</span>
              <span className="my-0.5 text-2xl font-black">{formatDate(at(d), locale, { day: "numeric" })}</span>
              <span className="text-xs font-bold">{formatDate(at(d), locale, { month: "long" })}</span>
            </button>
          );
        })}
      </div>

      <div role="radiogroup" aria-label={t("time")} className="mt-3 space-y-2.5">
        {DELIVERY_SLOTS.map((s) => {
          const on = s.id === slot;
          const fee = baseShipping + s.fee;
          return (
            <button key={s.id} type="button" role="radio" aria-checked={on} disabled={!date} onClick={() => date && onChange(date, s.id)}
              className={cn("flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3.5 text-start transition-colors disabled:opacity-50", on ? "border-brand bg-brand/10" : "border-border hover:border-foreground/30")}>
              <span className={cn("grid size-5 shrink-0 place-items-center rounded-full border-2", on ? "border-brand" : "border-muted-foreground/50")}>{on && <span className="size-2.5 rounded-full bg-brand" />}</span>
              <Clock className="size-4 text-muted-foreground" aria-hidden />
              <span className="flex-1 text-sm font-bold">{t(`slot.${s.id}`)}</span>
              {fee === 0 ? <span className="text-sm font-bold text-emerald-500">{t("free")}</span> : <Price value={fee} className="text-sm font-bold" />}
            </button>
          );
        })}
      </div>
    </section>
  );
}
