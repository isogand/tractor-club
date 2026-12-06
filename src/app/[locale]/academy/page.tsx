import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AcademyActions } from "@/src/components/academy/academy-actions";
import { AcademyHero } from "@/src/components/academy/academy-hero";
import { routing } from "@/src/i18n/routing";
import { getAcademyPhotos, getRegistrationSlots } from "@/src/lib/api/academy";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "academyPage" });
  return { title: t("metaTitle"), description: t("subtitle") };
}

export default async function AcademyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("academyPage");
  const [photos, slots] = await Promise.all([
    getAcademyPhotos(),
    getRegistrationSlots(),
  ]);

  return (
    <AcademyHero
      lineOne={t("lineOne")}
      lineTwo={t("lineTwo")}
      subtitle={t("subtitle")}
      photos={photos}
    >
      <AcademyActions slots={slots} />
    </AcademyHero>
  );
}
