import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LoginFlow } from "@/src/components/auth/login-flow";
import { redirect } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";
import { nextQuery, safeNext } from "@/src/lib/auth/next";
import { getSession } from "@/src/lib/session";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth" });
  return { title: t("title"), robots: { index: false } };
}

export default async function LoginPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const query = await searchParams;
  const raw = Array.isArray(query.next) ? query.next[0] : query.next;
  const next = safeNext(raw);

  const session = await getSession();
  if (session) {
    // a finished account goes where it wanted; an unfinished one continues where it stopped
    return redirect({
      href: session.user.profileCompletedAt ? (next ?? "/") : `/complete-profile${nextQuery(next)}`,
      locale,
    });
  }

  return <LoginFlow />;
}