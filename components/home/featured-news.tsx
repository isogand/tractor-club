import { useLocale, useTranslations } from "next-intl";
import { NewsCard } from "@/components/news/news-card";
import { SectionTitle } from "@/components/ui/section-title";
import type { News, NewsItem, Locale } from "@/types";


export function FeaturedNews({ news }: { news: News[] }) {
  const t = useTranslations("home");
  const locale = useLocale() as Locale;

  const [first, second, ...rest] = news;

  const getLocalizedNews = (item: News): NewsItem => ({
    ...item,
    title: item.title[locale],
    excerpt: item.excerpt[locale],
  });

  return (
    <section aria-labelledby="featured-news" className="py-16">
      <div className="page-container">
        <SectionTitle
          id="featured-news"
          href="/news"
          actionLabel={t("viewAll")}
        >
          {t("featuredNews")}
        </SectionTitle>

        <div className="grid gap-6 tablet:grid-cols-2">
          {first && (
            <NewsCard
              news={getLocalizedNews(first)}
              variant="featured"
              priority
            />
          )}

          {second && (
            <NewsCard
              news={getLocalizedNews(second)}
              variant="featured"
              priority
            />
          )}
        </div>

        {rest.length > 0 && (
          <div className="mt-6 grid gap-6 tablet:grid-cols-3">
            {rest.slice(0, 3).map((item) => (
              <NewsCard key={item.id} news={getLocalizedNews(item)} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}