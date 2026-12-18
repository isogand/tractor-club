import { BadgeCheck, Eye, HeartHandshake, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AddToCart } from "@/src/components/shop/add-to-cart";
import { LikeButton } from "@/src/components/shop/like-button";
import { Price } from "@/src/components/shop/price";
import { ProductGallery } from "@/src/components/shop/product-gallery";
import { ProductRow } from "@/src/components/shop/product-row";
import { RecentlyViewed } from "@/src/components/shop/recently-viewed";
import { ReviewForm } from "@/src/components/shop/review-form";
import { ReviewList } from "@/src/components/shop/review-list";
import { ReviewSummary } from "@/src/components/shop/review-summary";
import { Stars } from "@/src/components/shop/stars";
import { TrackView } from "@/src/components/shop/track-view";
import { Link } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";
import { formatNumber } from "@/src/lib/format";
import { getSession } from "@/src/lib/session";
import { ACADEMY_SHARE_PERCENT, FREE_SHIPPING_FROM, formatToman } from "@/src/lib/shop/constants";
import {
  getMyReview,
  getRatingSummary,
  getReviews,
  likedProductIds,
} from "@/src/lib/shop/engagement";
import { getProduct, getRelatedProducts } from "@/src/lib/shop/queries";
import type { Locale } from "@/src/types";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await getProduct(slug, locale as Locale);
  if (!product) return {};
  return {
    title: product.name,
    description: product.description,
    openGraph: { title: product.name, images: [product.images[0]] },
  };
}

export default async function ProductPage({ params }: Props) {
  const { locale: raw, slug } = await params;
  if (!hasLocale(routing.locales, raw)) notFound();
  setRequestLocale(raw);
  const locale = raw as Locale;

  const product = await getProduct(slug, locale);
  if (!product) notFound();

  const session = await getSession();
  const user = session?.user.profileCompletedAt ? session.user : null;
  const likedIds = user ? likedProductIds(user.id) : [];

  const t = await getTranslations("shop");
  const n = (value: number) => formatNumber(value, locale);
  const [related, summary, reviews] = await Promise.all([
    getRelatedProducts(product, locale, 8),
    getRatingSummary(product.id),
    getReviews(product.id, user?.id ?? null, 20),
  ]);
  const mine = user ? getMyReview(product.id, user.id) : null;

  const discount =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round((1 - product.price / product.oldPrice) * 100)
      : 0;

  const tab =
    "whitespace-nowrap border-b-2 border-transparent px-4 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground";

  return (
    <>
      <div className="page-container py-8">
        <TrackView productId={product.id} />

        <nav
          aria-label="breadcrumb"
          className="mb-6 text-sm text-muted-foreground"
        >
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/shop" className="hover:text-foreground">
                {t("title")}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link
                href={`/shop?category=${product.category}`}
                className="hover:text-foreground"
              >
                {t(`categories.${product.category}`)}
              </Link>
            </li>
          </ol>
        </nav>

        <div className="grid items-start gap-8 desktop:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,3.4fr)]">
          <div className="desktop:sticky desktop:top-32">
            <ProductGallery images={product.images} name={product.name} />
          </div>

          <div className="space-y-5">
            <h1 className="text-2xl font-black leading-snug tablet:text-3xl">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-3 text-sm">
              <a href="#reviews" className="inline-flex items-center gap-2">
                <Stars value={product.rating} />
                <span className="font-bold tabular-nums">
                  {product.reviewCount ? n(product.rating) : "–"}
                </span>
                <span className="text-muted-foreground">
                  ({t("reviews.count", { count: n(product.reviewCount) })})
                </span>
              </a>
              <LikeButton
                variant="pill"
                productId={product.id}
                initialLiked={likedIds.includes(product.id)}
                initialCount={product.likeCount}
                signedIn={Boolean(user)}
              />
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <Eye className="size-4" aria-hidden />
                {t("product.views", { count: n(product.views) })}
              </span>
              {product.soldCount > 0 && (
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <ShoppingBag className="size-4" aria-hidden />
                  {t("product.sold", { count: n(product.soldCount) })}
                </span>
              )}
            </div>

            {product.features.length > 0 && (
              <div>
                <h2 className="mb-3 font-bold">{t("product.features")}</h2>
                <dl className="grid grid-cols-2 gap-3">
                  {product.features.slice(0, 4).map((feature) => (
                    <div
                      key={feature.label}
                      className="rounded-xl bg-muted p-3"
                    >
                      <dt className="text-xs text-muted-foreground">
                        {feature.label}
                      </dt>
                      <dd className="mt-1 text-sm font-bold">
                        {feature.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                {product.features.length > 4 && (
                  <a
                    href="#features"
                    className="mt-3 inline-block text-sm font-semibold text-brand-text hover:underline"
                  >
                    {t("product.allFeatures")}
                  </a>
                )}
              </div>
            )}

            <p className="line-clamp-4 leading-8 text-muted-foreground">
              {product.description}
            </p>
          </div>

          <aside className="space-y-4 desktop:sticky desktop:top-32">
            <div className="rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm">
              <div className="flex flex-wrap items-baseline gap-3">
                <Price
                  value={product.price}
                  className="text-3xl font-black text-brand-text"
                />
                {discount > 0 && product.oldPrice && (
                  <>
                    <span className="tabular-nums text-muted-foreground line-through">
                      {formatToman(product.oldPrice, locale)}
                    </span>
                    <span className="rounded-full bg-brand px-3 py-0.5 text-sm font-bold text-brand-foreground">
                      {t("discount", { percent: n(discount) })}
                    </span>
                  </>
                )}
              </div>
              <div className="mt-6">
                <AddToCart product={product} />
              </div>
            </div>

            <ul className="space-y-3 rounded-2xl border border-border bg-card p-5 text-sm text-card-foreground">
              <li className="flex items-center gap-3">
                <Truck
                  className="size-5 shrink-0 text-brand-text"
                  aria-hidden
                />
                {t("product.perkShipping", {
                  amount: formatToman(FREE_SHIPPING_FROM, locale),
                })}
              </li>
              <li className="flex items-center gap-3">
                <BadgeCheck
                  className="size-5 shrink-0 text-brand-text"
                  aria-hidden
                />
                {t("product.perkOriginal")}
              </li>
              <li className="flex items-center gap-3">
                <ShieldCheck
                  className="size-5 shrink-0 text-brand-text"
                  aria-hidden
                />
                {t("product.perkSecure")}
              </li>
              {ACADEMY_SHARE_PERCENT > 0 && (
                <li className="flex items-center gap-3">
                  <HeartHandshake
                    className="size-5 shrink-0 text-brand-text"
                    aria-hidden
                  />
                  {t("product.perkAcademy", { percent: n(ACADEMY_SHARE_PERCENT) })}
                </li>
              )}
            </ul>
          </aside>
        </div>

        {/* description, features, reviews */}
        <nav
          className="mt-14 flex overflow-x-auto border-b border-border"
          aria-label={t("product.sections")}
        >
          <a href="#description" className={tab}>
            {t("product.description")}
          </a>
          {product.features.length > 0 && (
            <a href="#features" className={tab}>
              {t("product.features")}
            </a>
          )}
          <a href="#reviews" className={tab}>
            {t("product.reviews")} ({n(summary.count)})
          </a>
        </nav>

        <section id="description" className="scroll-mt-32 py-8">
          <h2 className="text-2xl font-black">{t("product.description")}</h2>
          <p className="mt-4 max-w-3xl leading-9 text-muted-foreground">
            {product.description}
          </p>
        </section>

        {product.features.length > 0 && (
          <section id="features" className="scroll-mt-32 py-4">
            <h2 className="text-2xl font-black">{t("product.features")}</h2>
            <dl className="mt-4 max-w-3xl overflow-hidden rounded-2xl border border-border">
              {product.features.map((feature) => (
                <div
                  key={feature.label}
                  className="grid grid-cols-[10rem_1fr] gap-4 px-5 py-3 text-sm odd:bg-muted/60"
                >
                  <dt className="text-muted-foreground">{feature.label}</dt>
                  <dd className="font-semibold">{feature.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <section id="reviews" className="scroll-mt-32 py-10">
          <h2 className="text-2xl font-black">{t("product.reviews")}</h2>
          <div className="mt-6 grid items-start gap-8 desktop:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div className="space-y-6">
              <div className="rounded-2xl border border-border bg-card p-6 text-card-foreground">
                <ReviewSummary summary={summary} />
              </div>
              <ReviewForm
                productId={product.id}
                signedIn={Boolean(user)}
                initial={mine}
              />
            </div>
            <ReviewList reviews={reviews} />
          </div>
        </section>
      </div>

      <RecentlyViewed excludeId={product.id} />
      <div className="pb-16">
        <ProductRow
          title={t("product.related")}
          products={related}
          likedIds={likedIds}
          signedIn={Boolean(user)}
        />
      </div>
    </>
  );
}
