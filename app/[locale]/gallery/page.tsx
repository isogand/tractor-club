import { ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { GalleryListCard } from "@/components/gallery/gallery-list-card";
import { PageBanner } from "@/components/layout/page-banner";
import { CategoryTabs } from "@/components/shared/category-tabs";
import { SortSelect } from "@/components/ui/sort-select";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getGalleries, type GallerySort } from "@/lib/api/galleries";
import type { Category } from "@/types";

const PAGE_SIZE = 9;
const MAX_LIMIT = 90;
const categories: Category[] = ["adults", "club", "academy", "women"];
const sorts: GallerySort[] = ["newest", "oldest", "views"];

type SearchParams = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "gallery" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function GalleryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  // Everything the page shows lives in the URL: ?category=adults&sort=views&limit=18
  const query = await searchParams;
  const category = categories.find((c) => c === first(query.category));
  const sort = sorts.find((s) => s === first(query.sort)) ?? "newest";
  const requested = Number(first(query.limit));
  const limit =
    Number.isFinite(requested) && requested >= PAGE_SIZE
      ? Math.min(Math.floor(requested), MAX_LIMIT)
      : PAGE_SIZE;

  const t = await getTranslations("gallery");
  const tc = await getTranslations("category");
  const { items, total } = await getGalleries({ category, sort, limit });

  const more = new URLSearchParams();
  if (category) more.set("category", category);
  if (sort !== "newest") more.set("sort", sort);
  more.set("limit", String(limit + PAGE_SIZE));

  return (
    <>
      <PageBanner title={t("title")} subtitle={t("subtitle")} />

      <div className="border-b border-border">
        <div className="page-container flex items-center justify-between gap-4">
          <Suspense fallback={null}>
            <CategoryTabs
              ariaLabel={t("filterLabel")}
              allLabel={t("all")}
              options={categories.map((c) => ({ value: c, label: tc(c) }))}
              className="-mb-px"
            />
            <SortSelect
              label={t("sortLabel")}
              defaultValue="newest"
              options={sorts.map((s) => ({ value: s, label: t(`sort.${s}`) }))}
              className="shrink-0"
            />
          </Suspense>
        </div>
      </div>

      <section
        aria-label={t("title")}
        className="page-container py-8 tablet:pb-24"
      >
        {items.length === 0 ? (
          <p className="py-24 text-center text-muted-foreground">
            {t("empty")}
          </p>
        ) : (
          <ul className="grid gap-x-4 gap-y-14 tablet:grid-cols-2 desktop:grid-cols-3">
            {items.map((gallery, index) => (
              <li key={gallery.id}>
                <GalleryListCard gallery={gallery} priority={index < 3} />
              </li>
            ))}
          </ul>
        )}

        {items.length < total && (
          <div className="mt-12 flex justify-center">
            <Link
              href={`/gallery?${more.toString()}`}
              scroll={false}
              className="inline-flex items-center gap-2 text-base font-medium text-brand-text hover:underline"
            >
              {t("showMore")}
              <ChevronDown className="size-4" aria-hidden />
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
