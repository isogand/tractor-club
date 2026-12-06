import { ArrowRight, CalendarDays, Eye, Images } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PhotoGrid } from "@/src/components/gallery/photo-grid";
import { Ornament } from "@/src/components/shared/ornament";
import { Link } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";
import { getGallery } from "@/src/lib/api/galleries";
import { formatDate, formatNumber } from "@/src/lib/format";
import { mockGalleries } from "@/src/mocks/galleries";

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return mockGalleries.map((gallery) => ({
    slug: gallery.slug,
  }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const gallery = await getGallery(slug);
  if (!gallery) return {};
  return {
    title: gallery.title,
    openGraph: { title: gallery.title, images: [gallery.cover] },
  };
}

export default async function GalleryDetailPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const gallery = await getGallery(slug);
  if (!gallery) notFound();

  const t = await getTranslations("gallery");
  const tc = await getTranslations("category");

  return (
    <article className="page-container py-8 tablet:py-12">
      <Link
        href="/gallery"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowRight className="size-4 ltr:rotate-180" aria-hidden />
        {t("back")}
      </Link>

      <header className="mb-8 mt-4 tablet:mb-10">
        <h1 className="max-w-4xl text-2xl font-black leading-relaxed tablet:text-4xl">
          {gallery.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1 font-medium text-brand-foreground rtl:flex-row-reverse">
            <Ornament className="size-3" />
            {tc(gallery.category)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-4" aria-hidden />
            <time dateTime={gallery.publishedAt}>
              {formatDate(gallery.publishedAt, locale)}
            </time>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Eye className="size-4" aria-hidden />
            {formatNumber(gallery.views, locale)}
            <span className="sr-only">{t("views")}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Images className="size-4" aria-hidden />
            {t("photos", { count: gallery.photosCount })}
          </span>
        </div>
      </header>

      <PhotoGrid photos={gallery.photos} title={gallery.title} />
    </article>
  );
}
