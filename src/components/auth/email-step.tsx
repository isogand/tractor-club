"use client";

import { Mail } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type FormEvent, type ReactNode } from "react";
import { isEmail } from "@/src/lib/api/auth";
import { cn } from "@/src/lib/utils";
import { AuthHeading } from "./auth-shell";
import { SubmitButton } from "./submit-button";

/** Login with an email: the same 5-digit code flow as the phone, the code arrives by email. */
export function EmailStep({
  initial = "",
  onSubmit,
  methodTabs,
}: {
  initial?: string;
  onSubmit: (email: string) => Promise<void>;
  methodTabs?: ReactNode;
}) {
  const t = useTranslations("auth");
  const [email, setEmail] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (loading) return;
    const value = email.trim().toLowerCase();
    if (!isEmail(value)) return setError(t("errors.invalidEmail"));
    setLoading(true);
    setError(null);
    try {
      await onSubmit(value);
    } catch {
      setError(t("errors.generic"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <AuthHeading title={t("title")} subtitle={t("subtitleEmail")} />
      {methodTabs}
      <form onSubmit={submit} noValidate className="mt-8">
        <div className={cn("flex h-12 items-center gap-2 rounded-md border bg-white px-3 focus-within:border-brand focus-within:ring-1 focus-within:ring-brand", error ? "border-brand" : "border-neutral-300")}>
          <Mail className="size-5 shrink-0 text-neutral-400" aria-hidden />
          <input
            type="email"
            dir="ltr"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="name@example.com"
            aria-label={t("emailLabel")}
            aria-invalid={error ? true : undefined}
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(null); }}
            className="min-w-0 flex-1 bg-transparent text-base text-black outline-none placeholder:text-neutral-400"
          />
        </div>
        {error && <p role="alert" className="mt-2 text-xs text-brand">{error}</p>}
        <SubmitButton loading={loading} className="mt-6">{t("requestCode")}</SubmitButton>
      </form>
    </>
  );
}
