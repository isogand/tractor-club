"use client";

import { ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  jalaliToDate,
  localizeDigits,
  parseJalali,
  toJalali,
  type Jalali,
} from "@/src/lib/profile/jalali";
import { cn } from "@/src/lib/utils";
import { toLatinDigits } from "@/src/lib/api/phone";

const MIN_YEAR = 1300;

const pad = (n: number, size = 2) => String(n).padStart(size, "0");
const keyOf = ({ jy, jm, jd }: Jalali) => jy * 10000 + jm * 100 + jd;
const format = ({ jy, jm, jd }: Jalali) => `${jy}/${pad(jm)}/${pad(jd)}`;
const toFields = ({ jy, jm, jd }: Jalali) => ({
  d: pad(jd),
  m: pad(jm),
  y: String(jy),
});

function monthLength(jy: number, jm: number) {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return jalaliToDate({ jy, jm: 12, jd: 30 }) ? 30 : 29; // Esfand has 30 days in a leap year
}

/** "14050904" -> "1405/09/04" */
function mask(raw: string) {
  const digits = toLatinDigits(raw).replace(/\D/g, "").slice(0, 8);
  let out = digits.slice(0, 4);
  if (digits.length > 4) out += `/${digits.slice(4, 6)}`;
  if (digits.length > 6) out += `/${digits.slice(6, 8)}`;
  return out;
}

interface JalaliDatePickerProps {
  /** "1405/09/04" (Latin digits), or a partial text while typing */
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  /** Classes of the text field */
  className?: string;
}

/** Date-of-birth field: type it, or open the Persian calendar. Future days cannot be chosen. */
export function JalaliDatePicker({
  value,
  onChange,
  placeholder,
  className,
}: JalaliDatePickerProps) {
  const t = useTranslations("datePicker");
  const locale = useLocale();
  const today = useMemo(() => toJalali(new Date()), []);

  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Jalali | null>(null);
  const [view, setView] = useState({ jy: today.jy, jm: today.jm });
  const [fields, setFields] = useState({ d: "", m: "", y: "" });

  const selectable = (j: Jalali) =>
    j.jy >= MIN_YEAR &&
    j.jm >= 1 &&
    j.jm <= 12 &&
    j.jd >= 1 &&
    j.jd <= monthLength(j.jy, j.jm) &&
    keyOf(j) <= keyOf(today);

  function openPicker() {
    if (open) return;
    const parsed = parseJalali(value);
    const valid = parsed && selectable(parsed) ? parsed : null;
    setDraft(valid);
    setView(
      valid ? { jy: valid.jy, jm: valid.jm } : { jy: today.jy, jm: today.jm },
    );
    setFields(valid ? toFields(valid) : { d: "", m: "", y: "" });
    setOpen(true);
  }

  function close() {
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function pick(day: number) {
    const next = { ...view, jd: day };
    setDraft(next);
    setFields(toFields(next));
  }

  function shift(delta: 1 | -1) {
    setView((current) => {
      let { jy, jm } = current;
      jm += delta;
      if (jm > 12) {
        jm = 1;
        jy += 1;
      }
      if (jm < 1) {
        jm = 12;
        jy -= 1;
      }
      return { jy, jm };
    });
  }

  function editField(part: "d" | "m" | "y", raw: string) {
    const text = toLatinDigits(raw)
      .replace(/\D/g, "")
      .slice(0, part === "y" ? 4 : 2);
    const next = { ...fields, [part]: text };
    setFields(next);

    const candidate = {
      jy: Number(next.y),
      jm: Number(next.m),
      jd: Number(next.d),
    };
    if (next.y.length === 4 && next.m && next.d && selectable(candidate)) {
      setDraft(candidate);
      setView({ jy: candidate.jy, jm: candidate.jm });
    } else {
      setDraft(null);
    }
  }

  function confirm() {
    if (!draft) return;
    onChange(format(draft));
    close();
    inputRef.current?.focus();
  }

  // month grid: the week starts on Saturday
  const first = jalaliToDate({ ...view, jd: 1 });
  const offset = ((first?.getUTCDay() ?? 0) + 1) % 7;
  const cells: (number | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: monthLength(view.jy, view.jm) }, (_, i) => i + 1),
  ];
  const monthName = first
    ? new Intl.DateTimeFormat(
        locale === "fa" ? "fa-IR-u-ca-persian" : "en-US-u-ca-persian",
        { month: "long", timeZone: "UTC" },
      ).format(first)
    : "";
  const weekdays = t.raw("weekdays") as string[];

  const canPrev = view.jy > MIN_YEAR || view.jm > 1;
  const canNext =
    view.jy < today.jy || (view.jy === today.jy && view.jm < today.jm);

  const small =
    "h-10 w-full rounded border border-neutral-300 bg-white text-center text-sm tabular-nums outline-none focus:border-brand";

  return (
    <div ref={rootRef}>
      <input
        ref={inputRef}
        value={localizeDigits(value, locale)}
        onChange={(event) => {
          onChange(mask(event.target.value));
          close();
        }}
        onClick={openPicker}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            openPicker();
          }
        }}
        placeholder={placeholder}
        inputMode="numeric"
        autoComplete="off"
        dir="ltr"
        aria-haspopup="dialog"
        // aria-expanded={open}
        className={className}
      />

      {open && (
        <>
          {/* phone: the calendar is a bottom sheet over a dimmed page */}
          <div
            aria-hidden
            className="fixed inset-0 z-20 bg-black/30 md:hidden"
          />

          <div
            role="dialog"
            aria-label={t("dialog")}
            className="fixed inset-x-4 bottom-4 z-30 rounded-md bg-white text-black shadow-2xl ring-1 ring-black/10 md:absolute md:inset-x-auto md:bottom-full md:left-1/2 md:mb-3 md:w-85 md:-translate-x-1/2"
          >
            {/* day / month / year */}
            <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-end gap-1.5 border-b border-neutral-200 p-3">
              {(
                [
                  ["d", t("day")],
                  ["m", t("month")],
                  ["y", t("year")],
                ] as const
              ).flatMap(([part, label], index) => [
                index > 0 ? (
                  <span
                    key={`${part}-sep`}
                    aria-hidden
                    className="pb-2 text-neutral-500"
                  >
                    /
                  </span>
                ) : null,
                <label
                  key={part}
                  className="block text-center text-xs text-neutral-600"
                >
                  {label}
                  <input
                    value={localizeDigits(fields[part], locale)}
                    onChange={(event) => editField(part, event.target.value)}
                    inputMode="numeric"
                    autoComplete="off"
                    dir="ltr"
                    className={cn(small, "mt-1")}
                  />
                </label>,
              ])}
            </div>

            {/* month title and arrows */}
            <div className="flex items-center justify-between px-3 py-2">
              <button
                type="button"
                onClick={() => shift(-1)}
                disabled={!canPrev}
                aria-label={t("previous")}
                className="grid size-8 place-items-center rounded text-brand disabled:text-neutral-300"
              >
                <ChevronRight className="size-5 ltr:rotate-180" aria-hidden />
              </button>
              <p className="text-sm font-medium" aria-live="polite">
                {monthName} {localizeDigits(String(view.jy), locale)}
              </p>
              <button
                type="button"
                onClick={() => shift(1)}
                disabled={!canNext}
                aria-label={t("next")}
                className="grid size-8 place-items-center rounded text-brand disabled:text-neutral-300"
              >
                <ChevronRight className="size-5 rtl:rotate-180" aria-hidden />
              </button>
            </div>

            {/* weekdays + days */}
            <div className="grid grid-cols-7 gap-y-1 px-3 pb-3 text-center">
              {weekdays.map((name) => (
                <span
                  key={name}
                  className="py-1 text-xs font-medium text-brand"
                >
                  {name}
                </span>
              ))}
              {cells.map((day, index) => {
                if (day === null) return <span key={`empty-${index}`} />;
                const here = keyOf({ ...view, jd: day });
                const selected = draft ? keyOf(draft) === here : false;
                return (
                  <button
                    key={day}
                    type="button"
                    disabled={here > keyOf(today)}
                    aria-pressed={selected}
                    onClick={() => pick(day)}
                    className={cn(
                      "mx-auto grid size-9 place-items-center rounded-full text-sm tabular-nums",
                      selected
                        ? "bg-brand font-semibold text-white"
                        : "hover:bg-neutral-100 disabled:text-neutral-300 disabled:hover:bg-transparent",
                    )}
                  >
                    {localizeDigits(String(day), locale)}
                  </button>
                );
              })}
            </div>

            {/* confirm / cancel */}
            <div className="flex gap-3 border-t border-neutral-200 p-3">
              <button
                type="button"
                onClick={confirm}
                disabled={!draft}
                className="h-10 flex-1 rounded bg-brand text-sm font-semibold text-white hover:bg-brand/90 disabled:opacity-50"
              >
                {t("confirm")}
              </button>
              <button
                type="button"
                onClick={close}
                className="h-10 flex-1 rounded border border-brand text-sm font-semibold text-brand hover:bg-brand/5"
              >
                {t("cancel")}
              </button>
            </div>

            {/* arrow towards the field (large screens) */}
            <span
              aria-hidden
              className="absolute -bottom-1.5 left-1/2 hidden size-3 -translate-x-1/2 rotate-45 border-b border-r border-neutral-200 bg-white md:block"
            />
          </div>
        </>
      )}
    </div>
  );
}
