"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { asset } from "@/src/lib/asset";
import type { Product } from "@/src/types";
import { ProductRow } from "./product-row";

/** "Recently viewed": only the products this person really opened (signed in or not). Renders nothing when empty. */
export function RecentlyViewed({ excludeId }: { excludeId?: number }) {
  const t = useTranslations("shop");
  const locale = useLocale();
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch(asset(`/api/shop/views?locale=${locale}&exclude=${excludeId ?? 0}`), {
      cache: "no-store",
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((json: { products?: Product[] } | null) => {
        if (!cancelled && json?.products) setProducts(json.products);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [locale, excludeId]);

  return (
    <ProductRow
      title={t("recent.title")}
      products={products}
      showLike={false}
    />
  );
}
