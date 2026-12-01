import { useTranslations } from "next-intl";
import { NewsCard } from "@/components/news/news-card";
import { SectionTitle } from "@/components/ui/section-title";
import type { News } from "@/types";

/** Two big cards, then up to three smaller ones. */
export function FeaturedNews({ news }: { news: News[] }) {
  const t = useTranslations("home");
  const [first, second, ...rest] = news;

  return (
    <section aria-labelledby="featured-news" className="py-16">
      <div className="page-container">
        <SectionTitle id="featured-news" href="/news" actionLabel={t("viewAll")}>
          {t("featuredNews")}
        </SectionTitle>

        <div className="grid gap-6 tablet:grid-cols-2">
          {first && <NewsCard news={first} variant="featured" priority />}
          {second && <NewsCard news={second} variant="featured" priority />}
        </div>

        {rest.length > 0 && (
          <div className="mt-6 grid gap-6 tablet:grid-cols-3">
            {rest.slice(0, 3).map((item) => (
              <NewsCard key={item.id} news={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
