"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, Loader2, Mail } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAuthUser } from "@/src/components/auth/auth-provider";
import { Skeleton } from "@/src/components/ui/skeleton";
import { asset } from "@/src/lib/asset";
import { isEmail } from "@/src/lib/email-check";
import { formatNumber } from "@/src/lib/format";
import { completeness, extraSchema, interestKeys, shirtSizes, type ExtraInput } from "@/src/lib/profile/extra-schema";
import { cn } from "@/src/lib/utils";

const KEY = ["profile", "extra"] as const;
const call = async <T,>(path: string, init?: RequestInit) => {
  const r = await fetch(asset(path), { ...init, headers: { "content-type": "application/json" } });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error("request failed"), { status: r.status, body });
  return body as T;
};

const input = "h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none transition-colors focus:border-brand/60 aria-[invalid=true]:border-brand";

function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold text-muted-foreground">{label}</span>
      {children}
      {error ? <span role="alert" className="mt-1 block text-xs text-brand-text">{error}</span> : hint ? <span className="mt-1 block text-[11px] text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 tablet:p-6">
      <h2 className="text-lg font-black">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** Add or replace the sign-in email: send a code to it, type the code, done. */
function EmailCard() {
  const t = useTranslations("account.form");
  const user = useAuthUser();
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = useMutation({
    mutationFn: () => call("/api/profile/email", { method: "POST", body: JSON.stringify({ email }) }),
    onSuccess: () => { setSent(true); setError(null); },
    onError: (e: { body?: { error?: string } }) => setError(e.body?.error === "taken" ? t("emailTaken") : t("emailInvalid")),
  });
  const verify = useMutation({
    mutationFn: () => call("/api/profile/email/verify", { method: "POST", body: JSON.stringify({ code }) }),
    onSuccess: () => { toast.success(t("emailSaved")); setSent(false); setCode(""); setEmail(""); void qc.invalidateQueries(); window.location.reload(); },
    onError: () => setError(t("codeWrong")),
  });

  return (
    <Card title={t("emailTitle")} subtitle={t("emailHint")}>
      {user?.email && (
        <p className="mb-4 flex items-center gap-2 text-sm" dir="auto">
          <BadgeCheck className="size-5 text-emerald-500" aria-hidden />
          <span dir="ltr" className="font-bold">{user.email}</span>
          <span className="text-xs text-muted-foreground">{t("verified")}</span>
        </p>
      )}
      {!sent ? (
        <div className="flex flex-wrap gap-2">
          <div className="relative min-w-60 flex-1">
            <Mail className="pointer-events-none absolute start-3 top-3.5 size-4 text-muted-foreground" aria-hidden />
            <input type="email" dir="ltr" value={email} onChange={(e) => { setEmail(e.target.value); setError(null); }} placeholder="name@example.com" aria-label={t("emailTitle")} className={cn(input, "ps-9")} />
          </div>
          <button type="button" disabled={!isEmail(email) || send.isPending} onClick={() => send.mutate()} className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-bold text-brand-foreground disabled:opacity-50">
            {send.isPending && <Loader2 className="size-4 animate-spin" aria-hidden />}{user?.email ? t("changeEmail") : t("addEmail")}
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <input inputMode="numeric" maxLength={5} dir="ltr" value={code} onChange={(e) => { setCode(e.target.value.replace(/\D/g, "")); setError(null); }} placeholder="•••••" aria-label={t("code")} className={cn(input, "w-40 text-center tracking-[0.5em]")} />
          <button type="button" disabled={code.length !== 5 || verify.isPending} onClick={() => verify.mutate()} className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-bold text-brand-foreground disabled:opacity-50">
            {verify.isPending && <Loader2 className="size-4 animate-spin" aria-hidden />}{t("confirm")}
          </button>
          <button type="button" onClick={() => { setSent(false); setCode(""); }} className="h-11 rounded-xl px-4 text-sm font-bold text-muted-foreground hover:bg-muted">{t("back")}</button>
        </div>
      )}
      {error && <p role="alert" className="mt-2 text-xs text-brand-text">{error}</p>}
    </Card>
  );
}

export function AccountForm({ phone }: { phone: string | null }) {
  const t = useTranslations("account.form");
  const locale = useLocale();
  const user = useAuthUser();
  const qc = useQueryClient();
  const { data, isPending, isError } = useQuery({ queryKey: KEY, queryFn: () => call<ExtraInput>("/api/profile/extra") });

  const form = useForm<ExtraInput>({ resolver: zodResolver(extraSchema), mode: "onTouched" });
  const { register, handleSubmit, control, reset, watch, setError, formState: { errors, isDirty, isSubmitting } } = form;

  useEffect(() => { if (data) reset(data); }, [data, reset]);

  const save = useMutation({
    mutationFn: (values: ExtraInput) => call("/api/profile/extra", { method: "PUT", body: JSON.stringify(values) }),
    onSuccess: (_r, values) => { qc.setQueryData(KEY, values); reset(values); toast.success(t("saved")); },
    onError: (e: { body?: { errors?: Record<string, string> } }) => {
      Object.keys(e.body?.errors ?? {}).forEach((k) => setError(k as keyof ExtraInput, { message: "invalid" }));
      toast.error(t("saveFailed"));
    },
  });

  if (isPending) return <div className="mx-auto max-w-3xl space-y-4" aria-busy><Skeleton className="h-24 rounded-2xl" /><Skeleton className="h-64 rounded-2xl" /><Skeleton className="h-64 rounded-2xl" /></div>;
  if (isError) return <p className="py-20 text-center text-muted-foreground">{t("loadFailed")}</p>;

  const percent = completeness(watch() as never, Boolean(user?.email));
  const err = (k: keyof ExtraInput) => (errors[k] ? t("invalid") : undefined);

  return (
    <form onSubmit={handleSubmit((v) => save.mutateAsync(v))} noValidate className="mx-auto max-w-3xl space-y-5">
      <div className="rounded-2xl border border-border bg-card p-5 tablet:p-6">
        <div className="flex items-center justify-between gap-4">
          <div><h1 className="text-2xl font-black">{t("title")}</h1><p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p></div>
          <p className="shrink-0 text-3xl font-black text-brand-text" dir="ltr">{formatNumber(percent, locale)}%</p>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={t("completeness")}>
          <div className="h-full rounded-full bg-brand transition-[width] duration-500" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <Card title={t("personal")}>
        <div className="grid gap-4 tablet:grid-cols-2">
          <Field label={t("firstName")} error={err("firstName")}><input {...register("firstName")} aria-invalid={!!errors.firstName} className={input} autoComplete="given-name" /></Field>
          <Field label={t("lastName")} error={err("lastName")}><input {...register("lastName")} aria-invalid={!!errors.lastName} className={input} autoComplete="family-name" /></Field>
          <Field label={t("phone")} hint={t("phoneHint")}><input value={phone ?? "—"} readOnly dir="ltr" className={cn(input, "bg-muted/50 text-muted-foreground")} /></Field>
          <Field label={t("shirtSize")}>
            <select {...register("shirtSize")} className={input}>{shirtSizes.map((s) => <option key={s} value={s}>{s || t("choose")}</option>)}</select>
          </Field>
          <div className="tablet:col-span-2">
            <Field label={t("bio")} error={err("bio")} hint={t("bioHint")}><textarea {...register("bio")} rows={3} maxLength={280} dir="auto" className="w-full resize-y rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-brand/60" /></Field>
          </div>
        </div>
      </Card>

      <EmailCard />

      <Card title={t("aboutYou")}>
        <div className="grid gap-4 tablet:grid-cols-2">
          <Field label={t("province")}><input {...register("province")} className={input} /></Field>
          <Field label={t("city")}><input {...register("city")} className={input} /></Field>
          <Field label={t("job")}><input {...register("job")} className={input} /></Field>
          <Field label={t("education")}><input {...register("education")} className={input} /></Field>
        </div>
      </Card>

      <Card title={t("fanTitle")}>
        <div className="grid gap-4 tablet:grid-cols-2">
          <Field label={t("favoritePlayer")}><input {...register("favoritePlayer")} className={input} /></Field>
          <Field label={t("supporterSince")} error={err("supporterSince")} hint={t("yearHint")}><input {...register("supporterSince")} inputMode="numeric" dir="ltr" placeholder="1390" className={input} /></Field>
          <Field label="Instagram" error={err("instagram")}><input {...register("instagram")} dir="ltr" placeholder="username" autoCapitalize="none" className={input} /></Field>
          <Field label="Telegram" error={err("telegram")}><input {...register("telegram")} dir="ltr" placeholder="username" autoCapitalize="none" className={input} /></Field>
        </div>
        <p className="mb-2 mt-6 text-xs font-bold text-muted-foreground">{t("interests")}</p>
        <Controller control={control} name="interests" render={({ field }) => (
          <div className="flex flex-wrap gap-2">
            {interestKeys.map((k) => {
              const on = field.value?.includes(k);
              return (
                <button key={k} type="button" aria-pressed={on} onClick={() => field.onChange(on ? field.value.filter((x) => x !== k) : [...(field.value ?? []), k])}
                  className={cn("h-9 rounded-full border px-4 text-sm font-bold transition-colors", on ? "border-brand bg-brand text-brand-foreground" : "border-border hover:bg-muted")}>
                  {t(`interestOptions.${k}`)}
                </button>
              );
            })}
          </div>
        )} />
      </Card>

      <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 flex justify-end desktop:bottom-4">
        <button type="submit" disabled={!isDirty || isSubmitting} className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-8 text-sm font-bold text-brand-foreground shadow-lg transition-opacity disabled:opacity-0">
          {isSubmitting && <Loader2 className="size-4 animate-spin" aria-hidden />}{t("save")}
        </button>
      </div>
    </form>
  );
}
