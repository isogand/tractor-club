"use client";

import { ChevronDown } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { GalleryListCard } from "@/src/components/gallery/gallery-list-card";
import { CategoryTabs } from "@/src/components/shared/category-tabs";
import { SortSelect } from "@/src/components/ui/sort-select";
import { Link } from "@/src/i18n/navigation";
import type { Gallery } from "@/src/types";
import { FilterBar } from "@/src/components/shared/filter-bar";
import { Suspense } from "react";

const PAGE_SIZE = 9;
const MAX_LIMIT = 90;

type GallerySort = "newest" | "oldest" | "views";

interface GalleryContentProps {
  galleries: Gallery[];
  categoryOptions: {
    value: string;
    label: string;
  }[];
  sortOptions: {
    value: GallerySort;
    label: string;
  }[];
  labels: {
    filterLabel: string;
    allLabel: string;
    sortLabel: string;
    showMore: string;
    empty: string;
  };
}

export function GalleryContent({
  galleries,
  categoryOptions,
  sortOptions,
  labels,
}: GalleryContentProps) {
  const searchParams = useSearchParams();

  const category = searchParams.get("category");
  const requestedSort = searchParams.get("sort");
  const requestedLimit = Number(searchParams.get("limit"));

  const sort: GallerySort = sortOptions.some(
    (option) => option.value === requestedSort,
  )
    ? (requestedSort as GallerySort)
    : "newest";

  const limit =
    Number.isFinite(requestedLimit) && requestedLimit >= PAGE_SIZE
      ? Math.min(Math.floor(requestedLimit), MAX_LIMIT)
      : PAGE_SIZE;

  const filtered = galleries.filter(
    (gallery) => !category || gallery.category === category,
  );

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "views") {
      return b.views - a.views;
    }

    const diff =
      new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime();

    return sort === "oldest" ? diff : -diff;
  });

  const visibleGalleries = sorted.slice(0, limit);

  const more = new URLSearchParams(searchParams.toString());
  more.set("limit", String(limit + PAGE_SIZE));

  return (
    <div>
      <div className="sticky top-(--topbar-h) desktop:top-22 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="page-container flex desktop:flex-row tablet:flex-row flex-col items-center justify-between gap-4">
          <CategoryTabs
            ariaLabel={labels.filterLabel}
            allLabel={labels.allLabel}
            options={categoryOptions}
            className="-mb-px"
          />

          <SortSelect
            label={labels.sortLabel}
            defaultValue="newest"
            options={sortOptions}
            className="mb-4 w-full shrink-0 tablet:w-auto tablet:mb-0"
          />
        </div>
      </div>

      <section
        aria-label={labels.filterLabel}
        className="page-container py-8 tablet:pb-24"
      >
        {visibleGalleries.length === 0 ? (
          <p className="py-24 text-center text-muted-foreground">
            {labels.empty}
          </p>
        ) : (
          <ul className="grid gap-x-4 gap-y-14 tablet:grid-cols-2 desktop:grid-cols-3">
            {visibleGalleries.map((gallery, index) => (
              <li key={gallery.id}>
                <GalleryListCard gallery={gallery} priority={index < 3} />
              </li>
            ))}
          </ul>
        )}

        {visibleGalleries.length < sorted.length && (
          <div className="mt-12 flex justify-center">
            <Link
              href={`/gallery?${more.toString()}`}
              scroll={false}
              className="inline-flex items-center gap-2 text-base font-medium text-brand-text hover:underline"
            >
              {labels.showMore}
              <ChevronDown className="size-4" aria-hidden />
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
