import { ArrowLeft } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { NewsCard } from "@/src/components/news/news-card";
import { SectionTitle } from "@/src/components/ui/section-title";
import { Button } from "@/src/components/ui/button";
import { Link } from "@/src/i18n/navigation";
import type { News, NewsItem, Locale } from "@/src/types";

export function FeaturedNews({ news }: { news: News[] }) {
  const t = useTranslations("home");
  const locale = useLocale() as Locale;

  const getLocalizedNews = (item: News): NewsItem => ({
    ...item,
    title: item.title[locale],
    excerpt: item.excerpt[locale],
  });

  return (
    <section
      id="home_news"
      className="relative pb-10 tablet:pb-16 desktop:pb-26"
    >
      <div className="page-container">
        <SectionTitle
          id="featured-news"
          href="/news"
          actionLabel={t("viewAll")}
        >
          {t("featuredNews")}
        </SectionTitle>

        <div className="grid grid-cols-1 gap-4 gap-y-5 tablet:grid-cols-6 tablet:gap-y-8">
          {news.slice(0, 5).map((item, index) => (
            <div
              key={item.id}
              className={
                index === 0
                  ? "col-span-1 tablet:col-span-6 desktop:col-span-3"
                  : index === 1
                    ? "col-span-1 tablet:col-span-3 desktop:col-span-3"
                    : "col-span-1 tablet:col-span-3 desktop:col-span-2"
              }
            >
              <NewsCard
                news={getLocalizedNews(item)}
                variant={index < 2 ? "featured" : undefined}
                priority={index < 2}
              />
            </div>
          ))}
        </div>

        {/* Mobile View All */}
        <Link
          href="/news"
          className="mt-6 flex w-full grow justify-center tablet:hidden"
        >
          <Button
            variant="outline"
            className="h-12 w-full max-w-[400px] rounded-lg border-black bg-white px-5 text-body2 text-black hover:bg-neutral-100/50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:hover:bg-neutral-800"
            endIcon={<ArrowLeft className="size-5" />}
          >
            {t("viewAll")}
          </Button>
        </Link>
      </div>
    </section>
  );
}
