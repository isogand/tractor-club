import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";
import { getNewsBySlug } from "@/src/lib/content/news";
import { formatDate, formatNumber } from "@/src/lib/format";
import type { Locale } from "@/src/types";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const n = getNewsBySlug(slug);
  if (!n) return {};
  const l = locale as Locale;
  return { title: n.title[l], description: n.excerpt[l], openGraph: { title: n.title[l], images: [n.image] } };
}

export default async function NewsArticle({ params }: Props) {
  const { locale: raw, slug } = await params;
  if (!hasLocale(routing.locales, raw)) notFound();
  setRequestLocale(raw);
  const locale = raw as Locale;
  const n = getNewsBySlug(slug);
  if (!n) notFound();
  const t = await getTranslations("newsPage");
  const tc = await getTranslations("category");

  return (
    <article className="page-container py-10 tablet:pb-24">
      <div className="mx-auto max-w-3xl">
        <Link href="/news" className="text-sm font-semibold text-brand-text hover:underline">{t("title")}</Link>
        <h1 className="mt-3 text-3xl font-black leading-snug tablet:text-4xl">{n.title[locale]}</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {tc(n.category)} · {formatDate(n.publishedAt, locale)} · {formatNumber(n.views, locale)}
        </p>
        <Image src={n.image} alt="" width={1200} height={675} priority className="mt-6 aspect-video w-full rounded-2xl object-cover" />
        <p className="mt-6 text-base leading-9">{n.excerpt[locale]}</p>
      </div>
    </article>
  );
}
