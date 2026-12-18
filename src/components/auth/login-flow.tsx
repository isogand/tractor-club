"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "@/src/i18n/navigation";
import { requestEmailOtp, requestOtp, startGoogleSignIn, verifyEmailOtp, verifyOtp } from "@/src/lib/api/auth";
import { countries, Country } from "@/src/lib/api/phone";
import { nextQuery, safeNext } from "@/src/lib/auth/next";
import { AuthShell } from "./auth-shell";
import { CodeStep } from "./code-step";
import { EmailStep } from "./email-step";
import { LoginMethodTabs, type LoginMethod } from "./login-method-tabs";
import { PhoneStep } from "./phone-step";

const KEY = "tc_login_method";
const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};

/**
 * Login | register. Two ways in, both end in the same 5-digit code screen:
 *   1. mobile number -> SMS code
 *   2. email -> code by email
 * The way you used last is remembered. A brand-new account (either way) continues to
 * "complete your profile"; a finished one goes straight to where it was heading.
 */
export function LoginFlow() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const router = useRouter();

  const stored = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(KEY),
    () => null,
  );
  const [chosen, setChosen] = useState<LoginMethod | null>(null);
  const method: LoginMethod = chosen ?? (stored === "email" ? "email" : "phone");
  const choose = (m: LoginMethod) => {
    setChosen(m);
    try { localStorage.setItem(KEY, m); } catch { /* private mode */ }
  };

  const [step, setStep] = useState<"identify" | "code">("identify");
  const [country, setCountry] = useState<Country>(countries[0]);
  const [local, setLocal] = useState("");
  const [email, setEmail] = useState("");
  const [next, setNext] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setNext(safeNext(params.get("next")));
    const ref = params.get("ref_code");
    if (ref) localStorage.setItem("tc_ref", ref.toUpperCase());
  }, []);

  const phone = `+${country.dial}${local}`;
  const phoneLabel = locale === "fa" ? local.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]) : phone;
  const done = () => router.replace(`/complete-profile${nextQuery(next)}`);
  const tabs = <LoginMethodTabs value={method} onChange={choose} />;

  if (step === "identify") {
    return (
      <AuthShell slogan={[t("sloganPhone1"), t("sloganPhone2")]}>
        {method === "phone" ? (
          <PhoneStep
            methodTabs={tabs}
            initialCountry={country}
            initialLocal={local}
            onSubmit={async (c, l) => {
              await requestOtp(`+${c.dial}${l}`);
              setCountry(c);
              setLocal(l);
              setStep("code");
            }}
            onGoogle={() => startGoogleSignIn(next)}
          />
        ) : (
          <EmailStep
            methodTabs={tabs}
            initial={email}
            onSubmit={async (value) => {
              await requestEmailOtp(value);
              setEmail(value);
              setStep("code");
            }}
          />
        )}
      </AuthShell>
    );
  }

  return (
    <AuthShell slogan={[t("sloganCode1"), t("sloganCode2")]} highlight={t("sloganCodeHighlight")}>
      {method === "phone" ? (
        <CodeStep
          phoneLabel={phoneLabel}
          onVerify={async (code) => {
            const ok = await verifyOtp(phone, code);
            if (ok) done();
            return ok;
          }}
          onResend={() => requestOtp(phone)}
          onChangeNumber={() => setStep("identify")}
        />
      ) : (
        <CodeStep
          via="email"
          phoneLabel={email}
          changeLabel={t("changeEmail")}
          onVerify={async (code) => {
            const ok = await verifyEmailOtp(email, code);
            if (ok) done();
            return ok;
          }}
          onResend={() => requestEmailOtp(email)}
          onChangeNumber={() => setStep("identify")}
        />
      )}
    </AuthShell>
  );
}
