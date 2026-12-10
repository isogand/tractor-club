"use client";

import { useLocale, useTranslations } from "next-intl";
import {
  useEffect,
  useRef,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";
import { cn } from "@/src/lib/utils";
import { toLatinDigits } from "@/src/lib/api/phone";

export const CODE_LENGTH = 5;

const clean = (value: string) => toLatinDigits(value).replace(/\D/g, "");

/**
 * One box per digit, always left to right. The value is a plain string of digits (no gaps):
 * typing, pasting, autofill (one-time-code) and Backspace all work on that string.
 */
export function OtpInput({
  value,
  onChange,
  invalid = false,
}: {
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
}) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-GB", {
    useGrouping: false,
  });

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  function update(next: string) {
    const trimmed = next.slice(0, CODE_LENGTH);
    onChange(trimmed);
    refs.current[Math.min(trimmed.length, CODE_LENGTH - 1)]?.focus();
  }

  function handleChange(index: number, raw: string) {
    const typed = clean(raw);
    if (typed.length === 0) {
      onChange(value.slice(0, index) + value.slice(index + 1));
    } else if (typed.length === 1) {
      update(value.slice(0, index) + typed + value.slice(index + 1));
    } else {
      update(value.slice(0, index) + typed); // paste / autofill
    }
  }

  function handleKeyDown(
    index: number,
    event: KeyboardEvent<HTMLInputElement>,
  ) {
    if (event.key === "Backspace" && !value[index] && index > 0) {
      event.preventDefault();
      onChange(value.slice(0, index - 1));
      refs.current[index - 1]?.focus();
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      refs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < CODE_LENGTH - 1) {
      event.preventDefault();
      refs.current[index + 1]?.focus();
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    update(clean(event.clipboardData.getData("text")));
  }

  return (
    <div dir="ltr" className="flex justify-center gap-2.5">
      {Array.from({ length: CODE_LENGTH }, (_, index) => (
        <input
          key={index}
          ref={(node) => {
            refs.current[index] = node;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          aria-label={t("otpDigit", { n: index + 1 })}
          aria-invalid={invalid || undefined}
          value={value[index] ? digits.format(Number(value[index])) : ""}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          onFocus={(event) => event.target.select()}
          className={cn(
            "size-[52px] rounded-md border bg-white text-center text-xl font-semibold outline-none",
            "focus:border-brand focus:ring-1 focus:ring-brand",
            invalid ? "border-brand" : "border-neutral-300",
          )}
        />
      ))}
    </div>
  );
}
