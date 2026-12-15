import { ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { PageBanner } from "@/src/components/layout/page-banner";
import { CategoryTabs } from "@/src/components/shared/category-tabs";
import { FilterBar } from "@/src/components/shared/filter-bar";
import { CategoryTiles } from "@/src/components/shop/category-tiles";
import { ProductCard } from "@/src/components/shop/product-card";
import { ProductRow } from "@/src/components/shop/product-row";
import { RecentlyViewed } from "@/src/components/shop/recently-viewed";
import { ShopBenefits } from "@/src/components/shop/shop-benefits";
import { ShopHero } from "@/src/components/shop/shop-hero";
import { TitleMarker } from "@/src/components/ui/section-title";
import { SortSelect } from "@/src/components/ui/sort-select";
import { Link } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";
import { getSession } from "@/src/lib/session";
import { likedProductIds } from "@/src/lib/shop/engagement";
import {
  countByCategory,
  getHeroProduct,
  getProducts,
} from "@/src/lib/shop/queries";
import { shopCategories, type Locale, type ShopSort } from "@/src/types";

const PAGE_SIZE = 12;
const MAX_LIMIT = 96;
const sorts: ShopSort[] = [
  "newest",
  "bestSelling",
  "topRated",
  "priceAsc",
  "priceDesc",
];

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function ShopPage({ params, searchParams }: Props) {
  const { locale: raw } = await params;
  if (!hasLocale(routing.locales, raw)) notFound();
  setRequestLocale(raw);
  const locale = raw as Locale;

  const query = await searchParams;
  const category = shopCategories.find(
    (item) => item === first(query.category),
  );
  const sort = sorts.find((item) => item === first(query.sort)) ?? "newest";
  const requested = Number(first(query.limit));
  const limit =
    Number.isFinite(requested) && requested >= PAGE_SIZE
      ? Math.min(Math.floor(requested), MAX_LIMIT)
      : PAGE_SIZE;
  // no filter, no sort, no "show more": the front page of the shop
  const landing = !category && !first(query.sort) && !first(query.limit);

  const session = await getSession();
  const signedIn = Boolean(session?.user.profileCompletedAt);
  const likedIds = session && signedIn ? likedProductIds(session.user.id) : [];

  const t = await getTranslations("shop");
  const { items, total } = await getProducts({ locale, category, sort, limit });

  const [hero, bestSellers, discounted] = landing
    ? await Promise.all([
        getHeroProduct(locale),
        getProducts({ locale, sort: "bestSelling", limit: 8 }),
        getProducts({ locale, discounted: true, limit: 8 }),
      ])
    : [null, null, null];

  const more = new URLSearchParams();
  if (category) more.set("category", category);
  if (sort !== "newest") more.set("sort", sort);
  more.set("limit", String(limit + PAGE_SIZE));

  return (
    <>
      {landing ? (
        <>
          {hero && <ShopHero product={hero} />}
          <ShopBenefits />
          <CategoryTiles counts={countByCategory()} />
          {bestSellers && (
            <ProductRow
              title={t("sections.bestSellers")}
              href="/shop?sort=bestSelling"
              products={bestSellers.items}
              likedIds={likedIds}
              signedIn={signedIn}
            />
          )}
          {discounted && (
            <ProductRow
              title={t("sections.discounts")}
              products={discounted.items}
              likedIds={likedIds}
              signedIn={signedIn}
            />
          )}
          <RecentlyViewed />
        </>
      ) : (
        <PageBanner
          title={category ? t(`categories.${category}`) : t("title")}
          subtitle={t("subtitle")}
        />
      )}

      <div id="all-products" className="scroll-mt-24">
        {landing && (
          <div className="page-container pt-8">
            <h2 className="flex items-center gap-3 text-2xl font-black tablet:text-3xl">
              <TitleMarker />
              {t("sections.all")}
            </h2>
          </div>
        )}

        <Suspense fallback={null}>
          <FilterBar>
            <div className="min-w-0">
              <CategoryTabs
                ariaLabel={t("filterLabel")}
                allLabel={t("all")}
                options={shopCategories.map((value) => ({
                  value,
                  label: t(`categories.${value}`),
                }))}
                className="-mb-px"
              />
            </div>
            <SortSelect
              label={t("sortLabel")}
              defaultValue="newest"
              options={sorts.map((value) => ({
                value,
                label: t(`sort.${value}`),
              }))}
              className="mb-4 w-full shrink-0 tablet:mb-0 tablet:w-auto"
            />
          </FilterBar>
        </Suspense>

        <section className="page-container py-8 tablet:pb-24">
          {items.length === 0 ? (
            <p className="py-24 text-center text-muted-foreground">
              {t("empty")}
            </p>
          ) : (
            <ul className="grid grid-cols-2 gap-4 tablet:grid-cols-3 tablet:gap-6 desktop:grid-cols-4">
              {items.map((product, index) => (
                <li key={product.id}>
                  <ProductCard
                    product={product}
                    liked={likedIds.includes(product.id)}
                    signedIn={signedIn}
                    priority={!landing && index < 4}
                  />
                </li>
              ))}
            </ul>
          )}

          {items.length < total && (
            <div className="mt-12 flex justify-center">
              <Link
                href={`/shop?${more.toString()}`}
                scroll={false}
                className="inline-flex items-center gap-2 text-base font-medium text-brand-text hover:underline"
              >
                {t("showMore")}
                <ChevronDown className="size-4" aria-hidden />
              </Link>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
