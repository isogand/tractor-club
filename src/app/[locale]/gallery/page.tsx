import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { PageBanner } from "@/src/components/layout/page-banner";
import { routing } from "@/src/i18n/routing";
import { getGalleries } from "@/src/lib/api/galleries";
import type { Category } from "@/src/types";
import { GalleryContent } from "./gallery-content";

const categories: Category[] = ["adults", "club", "academy", "women"];
const sorts = ["newest", "oldest", "views"] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  const t = await getTranslations({
    locale,
    namespace: "gallery",
  });

  return {
    title: t("title"),
    description: t("subtitle"),
  };
}

export default async function GalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const t = await getTranslations("gallery");
  const tc = await getTranslations("category");

  const { items } = await getGalleries({
    limit: Number.MAX_SAFE_INTEGER,
  });

  const categoryOptions = categories.map((category) => ({
    value: category,
    label: tc(category),
  }));

  const sortOptions = sorts.map((sort) => ({
    value: sort,
    label: t(`sort.${sort}`),
  }));

  return (
    <>
      <PageBanner title={t("title")} subtitle={t("subtitle")} />

      <div className="border-b border-border">
        <div className="page-container flex items-center justify-between gap-4">
          <Suspense fallback={null}>
            <GalleryContent
              galleries={items}
              categoryOptions={categoryOptions}
              sortOptions={sortOptions}
              labels={{
                filterLabel: t("filterLabel"),
                allLabel: t("all"),
                sortLabel: t("sortLabel"),
                showMore: t("showMore"),
                empty: t("empty"),
              }}
            />
          </Suspense>
        </div>
      </div>
    </>
  );
}
