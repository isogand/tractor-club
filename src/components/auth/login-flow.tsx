"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useRouter } from "@/src/i18n/navigation";
import { requestOtp, startGoogleSignIn, verifyOtp } from "@/src/lib/api/auth";
import { AuthShell } from "./auth-shell";
import { CodeStep } from "./code-step";
import { countries, Country } from "@/src/lib/api/phone";
import { PhoneStep } from "./phone-step";
import { nextQuery, safeNext } from "@/src/lib/auth/next";

/** Login | register: phone number -> 5-digit code. */
export function LoginFlow() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const router = useRouter();

  const [step, setStep] = useState<"phone" | "code">("phone");
  const [country, setCountry] = useState<Country>(countries[0]);
  const [local, setLocal] = useState("");
  const [next, setNext] = useState<string | null>(null);

  useEffect(() => {
    setNext(safeNext(new URLSearchParams(window.location.search).get("next")));
  }, []);

  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get("ref_code");
    if (ref) localStorage.setItem("tc_ref", ref.toUpperCase());
  }, []);

  const phone = `+${country.dial}${local}`;
  const phoneLabel =
    locale === "fa"
      ? local.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)])
      : phone;

  return step === "phone" ? (
    <AuthShell slogan={[t("sloganPhone1"), t("sloganPhone2")]}>
      <PhoneStep
        initialCountry={country}
        initialLocal={local}
        onSubmit={async (nextCountry, nextLocal) => {
          await requestOtp(`+${nextCountry.dial}${nextLocal}`);
          setCountry(nextCountry);
          setLocal(nextLocal);
          setStep("code");
        }}
        onGoogle={startGoogleSignIn}
      />
    </AuthShell>
  ) : (
    <AuthShell
      slogan={[t("sloganCode1"), t("sloganCode2")]}
      highlight={t("sloganCodeHighlight")}
    >
      <CodeStep
        phoneLabel={phoneLabel}
        onVerify={async (code) => {
          const ok = await verifyOtp(phone, code);
          if (ok) router.replace(`/complete-profile${nextQuery(next)}`);
          return ok;
        }}
        onResend={() => requestOtp(phone)}
        onChangeNumber={() => setStep("phone")}
      />
    </AuthShell>
  );
}
