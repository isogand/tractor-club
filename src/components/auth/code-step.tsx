"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/src/components/ui/button";
import { AuthHeading } from "./auth-shell";
import { formatClock } from "@/src/lib/api/phone";
import { CODE_LENGTH, OtpInput } from "./otp-input";
import { SubmitButton } from "./submit-button";

const RESEND_SECONDS = 120;

interface CodeStepProps {
  /** The number as shown to the user */
  phoneLabel: string;
  /** "Change number" by default; the email flow says "Change email" */
  changeLabel?: string;
  /** Where the code went: changes the sentence "code sent to …" */
  via?: "sms" | "email";
  /** Resolve true when the code is right */
  onVerify: (code: string) => Promise<boolean>;
  onResend: () => Promise<void>;
  onChangeNumber: () => void;
}

export function CodeStep({
  phoneLabel,
  changeLabel,
  via = "sms",
  onVerify,
  onResend,
  onChangeNumber,
}: CodeStepProps) {
  const t = useTranslations("auth");
  const locale = useLocale();

  const [code, setCode] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [left, setLeft] = useState(RESEND_SECONDS);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (left <= 0) return;

    const id = setTimeout(() => {
      setLeft((seconds) => seconds - 1);
    }, 1000);

    return () => clearTimeout(id);
  }, [left]);

  function reset() {
    setCode("");
    setAttempt((value) => value + 1);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (loading) return;
    if (code.length < CODE_LENGTH) {
      setError(t("codeIncomplete"));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const ok = await onVerify(code);
      if (ok) return; // the page is changing: keep the spinner
      setError(t("errors.wrongCode"));
      reset();
    } catch {
      setError(t("errors.generic"));
    }
    setLoading(false);
  }

  async function resend() {
    if (resending || left > 0 || verified) return;

    setResending(true);
    setError(null);

    try {
      await onResend();
      reset();
      setLeft(RESEND_SECONDS);
    } catch {
      setError(t("errors.generic"));
    } finally {
      setResending(false);
    }
  }

  return (
    <>
      <AuthHeading
        title={t("codeTitle")}
        subtitle={t.rich(via === "email" ? "codeSentEmail" : "codeSent", {
          phone: phoneLabel,
          phoneNumber: (chunks) => (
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
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onChangeNumber}
            disabled={loading || verified}
            className="h-auto px-2 py-1 text-[13px] text-brand"
          >
            {changeLabel ?? t("changeNumber")}
          </Button>
        </div>

        <div className="mt-5 flex justify-center text-[13px]">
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
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resend}
              loading={resending}
              disabled={verified || loading}
              className="h-auto px-2 py-1 text-brand"
            >
              {t("resend")}
            </Button>
          )}
        </div>

        <SubmitButton loading={loading} className="mt-8">
          {t("verify")}
        </SubmitButton>
      </form>
    </>
  );
}
