import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageBanner } from "@/src/components/layout/page-banner";
import { NewsContent } from "@/src/components/news/news-content";
import { routing } from "@/src/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "newsPage" });

  return {
    title: t("title"),
    description: t("subtitle"),
  };
}

export default async function NewsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);

  const t = await getTranslations("newsPage");

  return (
    <>
      <PageBanner title={t("title")} subtitle={t("subtitle")} />
      <NewsContent />
    </>
  );
}
