"use client";

import { ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type ReactNode,
} from "react";
import { Button } from "@/src/components/ui/button";
import { useRouter } from "@/src/i18n/navigation";
import { asset } from "@/src/lib/asset";
import { useSignOut } from "@/src/components/auth/use-sign-out";
import { authClient } from "@/src/lib/auth-client";
import { countryCodes, countryLabel } from "@/src/lib/profile/countries";
import { localizeDigits } from "@/src/lib/profile/jalali";
import {
  validateProfile,
  type ProfileErrors,
  type ProfileInput,
} from "@/src/lib/profile/validate";
import { cn } from "@/src/lib/utils";
import { AuthHeading, AuthShell } from "./auth-shell";
import { toLatinDigits } from "@/src/lib/api/phone";
import { SubmitButton } from "./submit-button";
import { JalaliDatePicker } from "./jalali-date-picker";
import { nextQuery } from "@/src/lib/auth/next";

const inputClass =
  "h-12 w-full rounded-md border bg-white px-4 text-base outline-none focus:border-brand focus:ring-1 focus:ring-brand";

function maskJalali(raw: string) {
  const digits = toLatinDigits(raw).replace(/\D/g, "").slice(0, 8);

  let out = digits.slice(0, 4);

  if (digits.length > 4) out += `/${digits.slice(4, 6)}`;
  if (digits.length > 6) out += `/${digits.slice(6, 8)}`;

  return out;
}

function FloatField({
  label,
  floated,
  error,
  children,
}: {
  label: string;
  floated: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="group relative">
        {children}

        <span
          className={cn(
            "pointer-events-none absolute start-3 -translate-y-1/2 bg-white px-1 text-neutral-500 transition-all",
            floated
              ? "top-0 text-xs"
              : "top-1/2 text-sm group-focus-within:top-0 group-focus-within:text-xs group-focus-within:text-brand",
          )}
        >
          {label}
        </span>
      </div>

      {error && (
        <p role="alert" className="mt-1 text-xs text-brand">
          {error}
        </p>
      )}
    </div>
  );
}

function CountryField({
  value,
  onChange,
  searchLabel,
  locale,
}: {
  value: string;
  onChange: (code: string) => void;
  searchLabel: string;
  locale: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const t = useTranslations("completeProfile");

  const items = useMemo(
    () =>
      [...countryCodes]
        .map((code) => ({
          code,
          label: countryLabel(code, locale),
        }))
        .sort((a, b) =>
          a.code === "IR"
            ? -1
            : b.code === "IR"
              ? 1
              : a.label.localeCompare(b.label),
        ),
    [locale],
  );

  const shown = items.filter((item) =>
    item.label.toLowerCase().includes(query.trim().toLowerCase()),
  );

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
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

  return (
    <div ref={rootRef} className="relative">
      <Button
        type="button"
        variant="outline"
        size="lg"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="h-12 w-full justify-between rounded-md border-neutral-300 bg-white px-4 text-base font-normal text-foreground hover:bg-white"
      >
        <span dir="auto">{countryLabel(value, locale)}</span>

        <ChevronDown
          aria-hidden
          className={cn("size-4 transition-transform", open && "rotate-180")}
        />
      </Button>

      {open && (
        <div className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-xl border border-neutral-200 bg-white p-2 shadow-xl shadow-black/10">
          <div className="relative">
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={searchLabel}
              aria-label={searchLabel}
              dir="rtl"
              className="h-11 w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 text-right text-sm text-neutral-800 outline-none transition placeholder:text-right placeholder:text-neutral-400 focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/10"
            />
          </div>

          <ul
            role="listbox"
            className="mt-2 max-h-60 space-y-1 overflow-y-auto"
          >
            {shown.length > 0 ? (
              shown.map((item) => {
                const selected = item.code === value;

                return (
                  <li key={item.code} role="presentation">
                    <Button
                      type="button"
                      variant="ghost"
                      size="md"
                      role="option"
                      aria-selected={selected}
                      dir="rtl"
                      onClick={() => {
                        onChange(item.code);
                        setOpen(false);
                        setQuery("");
                      }}
                      className={cn(
                        "h-auto w-full justify-between rounded-lg px-3 py-2.5 text-right text-sm font-normal",
                        selected
                          ? "bg-brand/10 font-semibold text-brand hover:bg-brand/15"
                          : "text-neutral-700 hover:bg-neutral-100",
                      )}
                    >
                      <span>{item.label}</span>

                      {selected && (
                        <span className="text-xs font-bold text-brand">✓</span>
                      )}
                    </Button>
                  </li>
                );
              })
            ) : (
              <li className="px-3 py-6 text-center text-sm text-neutral-400">
                {t("noCountriesFound")}
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

function subscribeToReferral(callback: () => void) {
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener("storage", callback);
  };
}

function getReferralSnapshot() {
  return localStorage.getItem("tc_ref") ?? "";
}

function getReferralServerSnapshot() {
  return "";
}

export function CompleteProfileForm({ next }: { next?: string | null }) {
  const t = useTranslations("completeProfile");
  const ta = useTranslations("auth");
  const locale = useLocale();
  const router = useRouter();
  const { refetch } = authClient.useSession();
  const { signOut: doSignOut } = useSignOut("/login");

  const [form, setForm] = useState({
    country: "IR",
    firstName: "",
    lastName: "",
    gender: "",
    birth: "",
    nationalCode: "",
    referral: "",
  });

  const [errors, setErrors] = useState<ProfileErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [switchingAccount, setSwitchingAccount] = useState(false);

  const storedReferral = useSyncExternalStore(
    subscribeToReferral,
    getReferralSnapshot,
    getReferralServerSnapshot,
  );

  const referralValue = form.referral || storedReferral;

  function set(
    key: keyof typeof form,
    value: string,
    errorKey?: keyof ProfileInput,
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));

    if (errorKey) {
      setErrors((current) => ({
        ...current,
        [errorKey]: undefined,
      }));
    }
  }

  function message(field: keyof ProfileInput) {
    const code = errors[field];

    if (!code) return undefined;

    if (field === "nationalCode" && code === "taken") {
      return t("errors.nationalCodeTaken");
    }

    if (field === "referralCode") {
      return t("errors.referralInvalid");
    }

    return t(code === "required" ? "errors.required" : "errors.invalid");
  }

  // To make the next page load faster
  useEffect(() => {
    router.prefetch("/registered");
  }, [router]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (loading) return; // Enter key or a second click while it is working

    const payload: ProfileInput = {
      country: form.country,
      firstName: form.firstName,
      lastName: form.lastName,
      gender: form.gender,
      birthJalali: form.birth,
      nationalCode: form.nationalCode,
      referralCode: form.referral,
    };

    const checked = validateProfile(payload);
    if (!checked.ok) {
      setErrors(checked.errors);
      return;
    }

    setLoading(true);
    setFormError(null);
    try {
      const response = await fetch(asset("/api/profile/complete"), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (response.status === 422) {
        setErrors((await response.json()).errors ?? {});
        setLoading(false);
        return;
      }
      if (!response.ok) throw new Error("request failed");

      localStorage.removeItem("tc_ref");
      void refetch(); // the header updates in the background, no need to wait for it
      router.replace(`/registered${nextQuery(next)}`);
      // `loading` stays on: the button remains disabled until the next page appears
    } catch {
      setFormError(t("errors.generic"));
      setLoading(false);
    }
  }

  async function switchAccount() {
    if (switchingAccount || loading) return;
    setSwitchingAccount(true);
    setFormError(null);
    const ok = await doSignOut();
    if (!ok) {
      setFormError(t("errors.generic"));
      setSwitchingAccount(false);
    }
  }

  const border = (field: keyof ProfileInput) =>
    errors[field] ? "border-brand" : "border-neutral-300";

  return (
    <AuthShell
      slogan={[ta("sloganCode1"), ta("sloganCode2")]}
      highlight={ta("sloganCodeHighlight")}
    >
      <AuthHeading title={t("title")} subtitle={t("subtitle")} />

      <div className="mt-5 text-center">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={switchAccount}
          loading={switchingAccount}
          disabled={loading}
          className="h-auto px-2 py-1 text-sm font-semibold text-brand"
        >
          {t("switchAccount")}
        </Button>
      </div>

      <form onSubmit={submit} noValidate className="mt-6 grid gap-4">
        <CountryField
          value={form.country}
          onChange={(code) => set("country", code, "country")}
          searchLabel={t("countrySearch")}
          locale={locale}
        />

        <div className="grid grid-cols-2 gap-4">
          <FloatField
            label={t("firstName")}
            floated={Boolean(form.firstName)}
            error={message("firstName")}
          >
            <input
              value={form.firstName}
              onChange={(event) =>
                set("firstName", event.target.value, "firstName")
              }
              autoComplete="given-name"
              dir="auto"
              className={cn(inputClass, border("firstName"))}
            />
          </FloatField>

          <FloatField
            label={t("lastName")}
            floated={Boolean(form.lastName)}
            error={message("lastName")}
          >
            <input
              value={form.lastName}
              onChange={(event) =>
                set("lastName", event.target.value, "lastName")
              }
              autoComplete="family-name"
              dir="auto"
              className={cn(inputClass, border("lastName"))}
            />
          </FloatField>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FloatField
            label={t("gender")}
            floated={Boolean(form.gender)}
            error={message("gender")}
          >
            <select
              value={form.gender}
              onChange={(event) => set("gender", event.target.value, "gender")}
              className={cn(
                inputClass,
                "appearance-none pe-10",
                border("gender"),
              )}
            >
              <option value="" hidden />
              <option value="female">{t("female")}</option>
              <option value="male">{t("male")}</option>
            </select>

            <ChevronDown
              aria-hidden
              className="pointer-events-none absolute inset-e-3 top-1/2 size-4 -translate-y-1/2"
            />
          </FloatField>

          <FloatField
            label={t("birthDate")}
            floated
            error={message("birthJalali")}
          >
            <JalaliDatePicker
              value={form.birth}
              onChange={(value) => set("birth", value, "birthJalali")}
              placeholder={t("birthPlaceholder")}
              className={cn(inputClass, "text-start", border("birthJalali"))}
            />
          </FloatField>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FloatField
            label={t("nationalCode")}
            floated={Boolean(form.nationalCode)}
            error={message("nationalCode")}
          >
            <input
              value={localizeDigits(form.nationalCode, locale)}
              onChange={(event) =>
                set(
                  "nationalCode",
                  toLatinDigits(event.target.value)
                    .replace(/\D/g, "")
                    .slice(0, 10),
                  "nationalCode",
                )
              }
              inputMode="numeric"
              dir="ltr"
              className={cn(inputClass, "text-start", border("nationalCode"))}
            />
          </FloatField>

          <FloatField
            label={t("referralCode")}
            floated={Boolean(referralValue)}
            error={message("referralCode")}
          >
            <input
              value={referralValue}
              onChange={(event) =>
                set(
                  "referral",
                  event.target.value.toUpperCase().slice(0, 8),
                  "referralCode",
                )
              }
              dir="ltr"
              className={cn(inputClass, "text-start", border("referralCode"))}
            />
          </FloatField>
        </div>

        {formError && (
          <p role="alert" className="text-center text-xs text-brand">
            {formError}
          </p>
        )}

        <SubmitButton loading={loading}>{t("submit")}</SubmitButton>
      </form>
    </AuthShell>
  );
}
