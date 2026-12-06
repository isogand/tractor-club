import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { PageBanner } from "@/src/components/layout/page-banner";
import { PlayerGrid } from "@/src/components/team/player-grid";
import { SquadSelect } from "@/src/components/team/squad-select";
import { routing } from "@/src/i18n/routing";
import { getSquad, squadSlugs } from "@/src/lib/api/squads";
import { mockSquads } from "@/src/mocks/squads";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    Object.keys(mockSquads).map((squad) => ({
      locale,
      squad,
    })),
  );
}
const BASE_PATH = "/team-players";

type Props = { params: Promise<{ locale: string; squad: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "team" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function SquadPage({ params }: Props) {
  const { locale, squad: slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const squad = await getSquad(slug);
  if (!squad) notFound();

  const t = await getTranslations("team");

  return (
    <>
      <PageBanner title={t("title")} subtitle={t("subtitle")} />
      <Suspense fallback={null}>
        <PlayerGrid
          groups={squad.groups}
          toolbar={
            <SquadSelect
              squads={squadSlugs.map((s) => ({
                slug: s,
                label: t(`squads.${s}`),
              }))}
              current={squad.slug}
              basePath={BASE_PATH}
              label={t("squadLabel")}
            />
          }
        />
      </Suspense>
    </>
  );
}
