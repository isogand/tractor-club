"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/src/components/ui/button";
import { AuthHeading } from "./auth-shell";
import { formatClock } from "@/src/lib/api/phone";
import { CODE_LENGTH, OtpInput } from "./otp-input";

const RESEND_SECONDS = 120;

interface CodeStepProps {
  /** The number as shown to the user */
  phoneLabel: string;
  /** Resolve true when the code is right */
  onVerify: (code: string) => Promise<boolean>;
  onResend: () => Promise<void>;
  onChangeNumber: () => void;
}

export function CodeStep({
  phoneLabel,
  onVerify,
  onResend,
  onChangeNumber,
}: CodeStepProps) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [code, setCode] = useState("");
  const [attempt, setAttempt] = useState(0); // remounts the boxes to reset the focus
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [left, setLeft] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (left <= 0) return;
    const id = setTimeout(() => setLeft((seconds) => seconds - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);

  function reset() {
    setCode("");
    setAttempt((value) => value + 1);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (code.length < CODE_LENGTH) {
      setError(t("codeIncomplete"));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const ok = await onVerify(code);
      if (!ok) {
        setError(t("errors.wrongCode"));
        reset();
      }
    } catch {
      setError(t("errors.generic"));
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    setError(null);
    reset();
    try {
      await onResend();
      setLeft(RESEND_SECONDS);
    } catch {
      setError(t("errors.generic"));
    }
  }

  return (
    <>
      <AuthHeading
        title={t("codeTitle")}
        subtitle={t.rich("codeSent", {
          phone: (chunks) => (
            <bdi dir="ltr" className="font-semibold">
              {chunks}
            </bdi>
          ),
        })}
      />

      <form onSubmit={submit} noValidate className="mt-16">
        <OtpInput
          key={attempt}
          value={code}
          onChange={(value) => {
            setCode(value);
            setError(null);
          }}
          invalid={Boolean(error)}
        />

        <p role="alert" className="mt-3 min-h-4 text-center text-xs text-brand">
          {error}
        </p>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={onChangeNumber}
            className="text-[13px] text-brand hover:underline"
          >
            {t("changeNumber")}
          </button>
        </div>

        <div className="mt-5 text-center text-[13px]">
          {left > 0 ? (
            <p>
              {t("resendIn")}{" "}
              <span
                dir="ltr"
                role="timer"
                className="inline-block font-bold tabular-nums text-brand"
              >
                {formatClock(left, locale)}
              </span>
            </p>
          ) : (
            <button
              type="button"
              onClick={resend}
              className="font-semibold text-brand hover:underline"
            >
              {t("resend")}
            </button>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={loading}
          className="mt-8 w-full rounded-sm"
        >
          {t("verify")}
        </Button>
      </form>
    </>
  );
}
