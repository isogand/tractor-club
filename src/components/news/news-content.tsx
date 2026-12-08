"use client";

import { ChevronDown } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";

import { DateRangeFilter } from "@/src/components/news/date-range-filter";
import { NewsListCard } from "@/src/components/news/news-list-card";
import { NewsSearch } from "@/src/components/news/news-search";
import { CategoryTabs } from "@/src/components/shared/category-tabs";
import { FilterBar } from "@/src/components/shared/filter-bar";
import { SortSelect } from "@/src/components/ui/sort-select";
import { Link } from "@/src/i18n/navigation";
import { getNews, type NewsSort, type NewsResult } from "@/src/lib/api/news";
import type { Category } from "@/src/types";

const PAGE_SIZE = 9;
const MAX_LIMIT = 90;

const categories: Category[] = ["adults", "club", "academy", "women"];
const sorts: NewsSort[] = ["newest", "oldest", "views"];
const DAY = /^\d{4}-\d{2}-\d{2}$/;

function NewsContentInner() {
  const searchParams = useSearchParams();
  const locale = useLocale() as "fa" | "en";

  const t = useTranslations("newsPage");
  const tc = useTranslations("category");

  const categoryParam = searchParams.get("category");
  const category = categories.find((c) => c === categoryParam);

  const sortParam = searchParams.get("sort");
  const sort = sorts.find((s) => s === sortParam) ?? "newest";

  const q = searchParams.get("q")?.trim() || undefined;

  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");

  const from = fromParam && DAY.test(fromParam) ? fromParam : undefined;

  const to = toParam && DAY.test(toParam) ? toParam : undefined;

  const requested = Number(searchParams.get("limit"));

  const limit =
    Number.isFinite(requested) && requested >= PAGE_SIZE
      ? Math.min(Math.floor(requested), MAX_LIMIT)
      : PAGE_SIZE;

  const [result, setResult] = useState<NewsResult>({
    items: [],
    total: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchNews() {
      try {
        setLoading(true);
        setError(false);

        const data = await getNews({
          locale,
          category,
          sort,
          q,
          from,
          to,
          limit,
        });

        if (!cancelled) {
          setResult(data);
        }
      } catch {
        if (!cancelled) {
          setError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchNews();

    return () => {
      cancelled = true;
    };
  }, [locale, category, sort, q, from, to, limit]);

  const more = new URLSearchParams();

  if (category) more.set("category", category);
  if (sort !== "newest") more.set("sort", sort);
  if (q) more.set("q", q);
  if (from) more.set("from", from);
  if (to) more.set("to", to);

  more.set("limit", String(limit + PAGE_SIZE));

  const { items, total } = result;

  return (
    <>
      <FilterBar>
        <div className="min-w-0">
          <CategoryTabs
            ariaLabel={t("filterLabel")}
            allLabel={t("all")}
            options={categories.map((c) => ({
              value: c,
              label: tc(c),
            }))}
            className="-mb-px"
          />
        </div>

        <div className="flex shrink-0 items-center gap-2 py-2">
          <SortSelect
            label={t("sortLabel")}
            defaultValue={sort}
            options={sorts.map((s) => ({
              value: s,
              label: t(`sort.${s}`),
            }))}
          />

          <DateRangeFilter />
          <NewsSearch />
        </div>
      </FilterBar>

      <section
        aria-label={t("title")}
        className="page-container py-8 tablet:pb-24"
      >
        {loading ? (
          <p className="py-24 text-center text-muted-foreground">Loading...</p>
        ) : error ? (
          <p className="py-24 text-center text-muted-foreground">
            {t("empty")}
          </p>
        ) : items.length === 0 ? (
          <p className="py-24 text-center text-muted-foreground">
            {t("empty")}
          </p>
        ) : (
          <ul className="grid gap-x-4 gap-y-14 tablet:grid-cols-2 desktop:grid-cols-3">
            {items.map((news, index) => (
              <li key={news.id}>
                <NewsListCard news={news} priority={index < 3} />
              </li>
            ))}
          </ul>
        )}

        {!loading && !error && items.length < total && (
          <div className="mt-12 flex justify-center">
            <Link
              href={`/news?${more.toString()}`}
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

export function NewsContent() {
  return (
    <Suspense fallback={null}>
      <NewsContentInner />
    </Suspense>
  );
}
