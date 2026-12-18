"use client";

import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/src/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { cn } from "@/src/lib/utils";
import { AuthHeading } from "./auth-shell";
import {
  countries,
  isValidPhone,
  normalizeLocalNumber,
  type Country,
} from "@/src/lib/api/phone";
import { TermsDialog } from "./terms-dialog";
import { SubmitButton } from "./submit-button";

function Flag({ code }: { code: string }) {
  const cls = "h-3.5 w-5 shrink-0 rounded-[2px]";
  return (
    <svg viewBox="0 0 30 20" aria-hidden className={cls}>
      <rect width="30" height="6.67" fill="#239f40" />
      <rect y="6.67" width="30" height="6.67" fill="#fff" />
      <rect y="13.33" width="30" height="6.67" fill="#da0000" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className="size-5">
      <path
        fill="#EA4335"
        d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"
      />
      <path
        fill="#FBBC05"
        d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"
      />
    </svg>
  );
}

interface PhoneStepProps {
  initialCountry?: Country;
  initialLocal?: string;
  /** Called with a valid number; throw to show a generic error */
  onSubmit: (country: Country, local: string) => Promise<void>;
  onGoogle: () => Promise<void>;
  /** The SMS | Email switch, shown under the title */
  methodTabs?: React.ReactNode;
}

export function PhoneStep({
  initialCountry = countries[0],
  initialLocal = "",
  onSubmit,
  onGoogle,
  methodTabs,
}: PhoneStepProps) {
  const t = useTranslations("auth");
  const [country, setCountry] = useState(initialCountry);
  const [local, setLocal] = useState(initialLocal);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  // Google sent the user back with ?error=...: show the message and clean the address
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("error")) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setError(t("errors.google"));
      window.history.replaceState(null, "", window.location.pathname);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

      const normalizedNumber = normalizeLocalNumber(local);

    if (!isValidPhone(country, normalizedNumber)) {
      setError(t("errors.invalidPhone"));
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await onSubmit(country, normalizedNumber);
    } catch {
      setError(t("errors.generic"));
    } finally {
      setLoading(false);
    }
  }

  async function google() {
    setError(null);
    try {
      await onGoogle();
    } catch {
      setError(t("errors.google"));
    }
  }

  return (
    <>
      <AuthHeading title={t("title")} subtitle={t("subtitle")} />
      {methodTabs}

      <form onSubmit={submit} noValidate className="mt-8">
        {/* The number is always typed left to right, with the country picker before it */}
        <div dir="ltr" className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={t("countryLabel")}
              className="flex h-12 shrink-0 items-center gap-2 rounded-md border border-neutral-300 bg-neutral-100 px-3 text-sm font-medium hover:bg-neutral-200"
            >
              <Flag code={country.code} />
              {country.code.toUpperCase()}
              <ChevronDown className="size-4" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-44">
              {countries.map((item) => (
                <DropdownMenuItem
                  key={item.code}
                  onClick={() => setCountry(item)}
                  className="gap-2"
                >
                  <Flag code={item.code} />
                  {item.code.toUpperCase()}
                  <span className="ms-auto text-muted-foreground">
                    +{item.dial}
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <div
            className={cn(
              "flex h-12 min-w-0 flex-1 items-center rounded-md border bg-white px-3 focus-within:border-brand focus-within:ring-1 focus-within:ring-brand",
              error ? "border-brand" : "border-neutral-300",
            )}
          >
            <span className="text-base font-medium">+{country.dial}</span>
            <span aria-hidden className="mx-2 h-5 w-px bg-neutral-300" />
            <input
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              aria-label={t("phoneLabel")}
              aria-invalid={error ? true : undefined}
              value={local}
              onChange={(event) => {
                setLocal(normalizeLocalNumber(event.target.value));
                setError(null);
              }}
              className="min-w-0 flex-1 bg-transparent text-base outline-none"
            />
          </div>
        </div>
        {error && (
          <p role="alert" className="mt-2 text-xs text-brand">
            {error}
          </p>
        )}

        <SubmitButton loading={loading} className="mt-6">
          {t("requestCode")}
        </SubmitButton>
        <button
          type="button"
          onClick={google}
          className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-sm border border-neutral-900 bg-white font-semibold text-black transition-colors hover:bg-neutral-50"
        >
          <GoogleIcon />
          {t("google")}
        </button>
        <p className="mt-4 text-center text-sm">
          {t.rich("agreement", {
            terms: (chunks) => (
              <button
                type="button"
                onClick={() => setTermsOpen(true)}
                className="font-bold text-brand hover:underline"
              >
                {chunks}
              </button>
            ),
          })}
        </p>
      </form>

      <TermsDialog open={termsOpen} onClose={() => setTermsOpen(false)} />
    </>
  );
}
