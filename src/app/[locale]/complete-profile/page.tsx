import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";
import { getSession } from "@/src/lib/session";
import { CompleteProfileForm } from "@/src/components/auth/complete-profile-form";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "completeProfile" });
  return { title: t("title"), robots: { index: false } };
}

export default async function CompleteProfilePage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const session = await getSession();
  if (!session) return redirect({ href: "/login", locale });
  if (session.user.profileCompletedAt) return redirect({ href: "/", locale });

  return <CompleteProfileForm />;
}
