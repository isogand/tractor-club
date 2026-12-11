import { ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { TitleMarker } from "@/src/components/ui/section-title";
import { SortSelect } from "@/src/components/ui/sort-select";
import { VideoCard } from "@/src/components/video/video-card";
import { Link } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";
import { getVideos, type VideoSort } from "@/src/lib/api/videos";
import { cn } from "@/src/lib/utils";
import { videoCategories, type Locale, type VideoCategory } from "@/src/types";

const PAGE_SIZE = 9;
const MAX_LIMIT = 90;
const slugs = ["all", ...videoCategories] as const;
const sorts: VideoSort[] = ["newest", "oldest", "views"];

type Props = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!(slugs as readonly string[]).includes(slug)) return {};
  const t = await getTranslations({ locale, namespace: "video.categories" });
  return { title: t(slug as (typeof slugs)[number]) };
}

export default async function VideoCategoryPage({
  params,
  searchParams,
}: Props) {
  const { locale: raw, slug } = await params;
  if (!hasLocale(routing.locales, raw)) notFound();
  if (!(slugs as readonly string[]).includes(slug)) notFound();
  setRequestLocale(raw);
  const locale = raw as Locale;

  const query = await searchParams;
  const sort = sorts.find((item) => item === first(query.sort)) ?? "newest";
  const requested = Number(first(query.limit));
  const limit =
    Number.isFinite(requested) && requested >= PAGE_SIZE
      ? Math.min(Math.floor(requested), MAX_LIMIT)
      : PAGE_SIZE;

  const t = await getTranslations("video");
  const tc = await getTranslations("video.categories");

  const { items, total } = await getVideos({
    locale,
    category: slug === "all" ? undefined : (slug as VideoCategory),
    sort,
    limit,
  });

  const more = new URLSearchParams();
  if (sort !== "newest") more.set("sort", sort);
  more.set("limit", String(limit + PAGE_SIZE));

  return (
    <div className="page-container py-8 tablet:pb-24">
      <nav
        aria-label={t("filterLabel")}
        className="border-b border-border pb-6"
      >
        <ul className="flex gap-3 overflow-x-auto pb-1">
          {slugs.map((item) => {
            const active = item === slug;
            return (
              <li key={item} className="shrink-0">
                <Link
                  href={`/video/categories/${item}`}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-block whitespace-nowrap rounded-full border px-5 py-2 text-sm transition-colors",
                    active
                      ? "border-brand font-semibold text-brand-text"
                      : "border-border text-muted-foreground hover:text-foreground",
                  )}
                >
                  {tc(item)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="flex items-center gap-3 text-3xl font-black">
          <TitleMarker />
          {tc(slug as (typeof slugs)[number])}
        </h1>
        <Suspense fallback={null}>
          <SortSelect
            label={t("sortLabel")}
            defaultValue="newest"
            options={sorts.map((value) => ({
              value,
              label: t(`sort.${value}`),
            }))}
            className="w-48 tablet:w-48"
          />
        </Suspense>
      </div>

      {items.length === 0 ? (
        <p className="py-24 text-center text-muted-foreground">{t("empty")}</p>
      ) : (
        <ul className="mt-8 grid gap-x-6 gap-y-10 tablet:grid-cols-2 desktop:grid-cols-3">
          {items.map((video, index) => (
            <li key={video.id}>
              <VideoCard video={video} priority={index < 3} />
            </li>
          ))}
        </ul>
      )}

      {items.length < total && (
        <div className="mt-12 flex justify-center">
          <Link
            href={`/video/categories/${slug}?${more.toString()}`}
            scroll={false}
            className="inline-flex items-center gap-2 text-base font-medium text-brand-text hover:underline"
          >
            {t("showMore")}
            <ChevronDown className="size-4" aria-hidden />
          </Link>
        </div>
      )}
    </div>
  );
}
