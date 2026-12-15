"use client";

import { CalendarDays, FilterX } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import DatePicker from "react-multi-date-picker";
import DateObject from "react-date-object";
import persian from "react-date-object/calendars/persian";
import gregorian from "react-date-object/calendars/gregorian";
import persian_fa from "react-date-object/locales/persian_fa";
import gregorian_en from "react-date-object/locales/gregorian_en";

import { Button } from "@/src/components/ui/button";
import { useUrlParams } from "@/src/hooks/use-url-params";
import { cn } from "@/src/lib/utils";

const DAY = /^\d{4}-\d{2}-\d{2}$/;

function isValidDay(value: string | null | undefined): value is string {
  return Boolean(value && DAY.test(value));
}

function isoToDateObject(value: string | null | undefined): DateObject | null {
  if (!isValidDay(value)) return null;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day, 12);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return new DateObject({
    date,
    calendar: gregorian,
    locale: gregorian_en,
  });
}

function toIsoDate(date: DateObject): string {
  return date.convert(gregorian).format("YYYY-MM-DD");
}

function getTodayIso(): string {
  const today = new Date();

  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
}

export function DateRangeFilter() {
  const locale = useLocale();
  const isPersian = locale.startsWith("fa");

  const t = useTranslations("news.dateFilter");
  const { get, set } = useUrlParams();

  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState(get("from") ?? "");
  const [to, setTo] = useState(get("to") ?? "");

  const wrapperRef = useRef<HTMLDivElement>(null);

  const active = Boolean(get("from") || get("to"));

  const calendar = isPersian ? persian : gregorian;
  const calendarLocale = isPersian ? persian_fa : gregorian_en;
  const dateFormat = isPersian ? "YYYY/MM/DD" : "MM/DD/YYYY";

  const today = new Date();
  today.setHours(12, 0, 0, 0);

  const maxDate = new DateObject({
    date: today,
    calendar: gregorian,
    locale: gregorian_en,
  }).convert(calendar);

  const range = [isoToDateObject(from), isoToDateObject(to)].filter(
    (date): date is DateObject => date !== null,
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFrom(get("from") ?? "");
    setTo(get("to") ?? "");
  }, [get]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  function handleRangeChange(dates: DateObject[] | DateObject | null) {
    if (!dates) {
      setFrom("");
      setTo("");
      return;
    }

    const selectedDates = Array.isArray(dates) ? dates : [dates];

    if (selectedDates.length === 0) {
      setFrom("");
      setTo("");
      return;
    }

    const sortedDates = [...selectedDates].sort(
      (a, b) => a.toDate().getTime() - b.toDate().getTime(),
    );

    setFrom(toIsoDate(sortedDates[0]));
    setTo(sortedDates.length > 1 ? toIsoDate(sortedDates[1]) : "");
  }

  function apply() {
    if (from && to && from > to) return;

    const todayIso = getTodayIso();

    if ((from && from > todayIso) || (to && to > todayIso)) return;

    set({
      from: from || null,
      to: to || null,
    });

    setOpen(false);
  }

  function clear() {
    setFrom("");
    setTo("");

    set({
      from: null,
      to: null,
    });

    setOpen(false);
  }

  const fieldClassName = cn(
    "h-11 w-full rounded-lg border border-border",
    "bg-background px-3 text-base text-foreground",
    "outline-none transition-colors",
    "focus:border-brand focus:ring-2 focus:ring-brand/20",
  );

  return (
    <div ref={wrapperRef} className="relative shrink-0">
      <button
        type="button"
        aria-label={t("label")}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "relative grid size-10 place-items-center rounded-lg",
          "border border-border transition-colors hover:bg-foreground/5",
          open && "bg-foreground/5",
        )}
      >
        <CalendarDays className="size-5" aria-hidden />

        {active && (
          <span
            aria-hidden
            className="absolute -end-1 -top-1 size-2.5 rounded-full bg-brand"
          />
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={t("label")}
          dir={isPersian ? "rtl" : "ltr"}
          className={cn(
            "absolute end-0 top-full z-40 mt-3",
            "w-[min(25rem,calc(100vw-2rem))]",
            "rounded-xl border border-border bg-card p-4",
            "text-card-foreground shadow-xl",
          )}
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">{t("label")}</h2>

            <button
              type="button"
              onClick={clear}
              className={cn(
                "inline-flex items-center gap-1.5 text-sm",
                "text-muted-foreground transition-colors",
                "hover:text-foreground",
              )}
            >
              <FilterX className="size-4" aria-hidden />
              {t("clear")}
            </button>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0 space-y-1.5 text-sm font-medium">
                <span>{t("from")}</span>
                <div className={cn(fieldClassName, "flex items-center")}>
                  {range[0]?.convert(calendar).format(dateFormat) || "—"}
                </div>
              </div>

              <div className="min-w-0 space-y-1.5 text-sm font-medium">
                <span>{t("to")}</span>
                <div className={cn(fieldClassName, "flex items-center")}>
                  {range[1]?.convert(calendar).format(dateFormat) || "—"}
                </div>
              </div>
            </div>

            <DatePicker
              value={range}
              onChange={handleRangeChange}
              range
              rangeHover
              calendar={calendar}
              locale={calendarLocale}
              format={dateFormat}
              maxDate={maxDate}
              calendarPosition="bottom-right"
              containerClassName="w-full"
              inputClass="hidden"
              editable={false}
              hideOnScroll
              className="w-full"
            />
          </div>

          {from && to && from > to && (
            <p className="mt-2 text-sm text-destructive">{t("invalidRange")}</p>
          )}

          <Button
            onClick={apply}
            size="lg"
            className="mt-4 w-full"
            disabled={Boolean(from && to && from > to)}
          >
            {t("apply")}
          </Button>
        </div>
      )}
    </div>
  );
}
