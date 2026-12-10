import { ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/src/i18n/routing";
import { db } from "@/src/lib/db";
import { formatDate } from "@/src/lib/format";

type Props = { params: Promise<{ locale: string; code: string }> };

export const metadata: Metadata = { robots: { index: false } };

export default async function PublicProfilePage({ params }: Props) {
  const { locale, code } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const row = db
    .prepare(
      `SELECT firstName, fanNumber, profileCompletedAt AS joinedAt FROM "user"
       WHERE fanNumber = ? AND profileCompletedAt IS NOT NULL`,
    )
    .get(code.toUpperCase()) as
    | { firstName: string; fanNumber: string; joinedAt: string }
    | undefined;
  if (!row) notFound();

  const t = await getTranslations("profile");

  return (
    <div className="page-container py-16">
      <div className="mx-auto max-w-xl rounded-xl border border-border bg-card p-8 text-center text-card-foreground">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500 bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
          <ShieldCheck className="size-4" aria-hidden />
          {t("badge")}
        </span>
        <h1 className="mt-4 text-4xl font-black" dir="auto">
          {row.firstName}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {t("fanNumber")} :{" "}
          <bdi dir="ltr" className="font-bold text-brand-text">
            {row.fanNumber}
          </bdi>
        </p>
        <p className="mt-2 text-sm">
          {t("memberSince")} :{" "}
          <span className="font-bold">{formatDate(row.joinedAt, locale)}</span>
        </p>
      </div>
    </div>
  );
}
