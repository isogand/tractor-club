import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";
import { getSession } from "@/src/lib/session";
import { RegisteredView } from "@/src/components/auth/registered-view";
import next from "next";
import { safeNext } from "@/src/lib/auth/next";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "registered" });
  return { title: t("sloganTitle"), robots: { index: false } };
}

export default async function RegisteredPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const session = await getSession();
  if (!session) return redirect({ href: "/login", locale });
  if (!session.user.profileCompletedAt) {
    return redirect({ href: "/complete-profile", locale });
  }

  const { firstName, lastName, fanNumber } = session.user;

  const query = await searchParams;
  const next = safeNext(Array.isArray(query.next) ? query.next[0] : query.next);

  return (
    <RegisteredView
      name={`${firstName ?? ""} ${lastName ?? ""}`.trim()}
      fanNumber={fanNumber ?? ""}
      next={next}
    />
  );
}
