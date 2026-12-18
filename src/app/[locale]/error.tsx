"use client";

import { RotateCcw, Headset } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { Link } from "@/src/i18n/navigation";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("errors");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="relative isolate flex min-h-[70svh] items-center justify-center px-5 py-20">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 start-1/2 size-[30rem] -translate-x-1/2 rounded-full bg-brand/20 blur-[120px]" />
      </div>
      <div className="mx-auto max-w-lg text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-4 py-1.5 text-xs font-bold text-brand-text">
          <span className="size-2 rounded-full bg-brand" />
          {t("errorBadge")}
        </span>
        <h1 className="mt-5 text-3xl font-black tablet:text-4xl">{t("errorTitle")}</h1>
        <p className="mt-4 text-sm leading-8 text-muted-foreground tablet:text-base">{t("errorText")}</p>
        {error.digest && (
          <p className="mt-3 text-xs text-muted-foreground">
            {t("reference")}: <span dir="ltr" className="font-mono">{error.digest}</span>
          </p>
        )}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-brand px-7 text-sm font-bold text-brand-foreground transition-colors hover:bg-brand/90"
          >
            <RotateCcw className="size-4" aria-hidden />
            {t("retry")}
          </button>
          <Link
            href="/profile/support"
            className="inline-flex h-12 items-center gap-2 rounded-full border border-border px-7 text-sm font-bold hover:bg-muted"
          >
            <Headset className="size-4" aria-hidden />
            {t("support")}
          </Link>
        </div>
      </div>
    </section>
  );
}
