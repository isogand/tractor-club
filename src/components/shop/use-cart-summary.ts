"use client";

import { useLocale } from "next-intl";
import { useEffect, useState } from "react";
import { asset } from "@/src/lib/asset";
import type { CartItem, CartSummary } from "@/src/types";

/** Asks the server for the real names, prices and stock of the cart. */
export function useCartSummary(items: CartItem[]) {
  const locale = useLocale();
  const [summary, setSummary] = useState<CartSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const key = JSON.stringify(items);

  useEffect(() => {
    if (items.length === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSummary(null);
      setError(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(false);

    const id = setTimeout(async () => {
      try {
        const response = await fetch(asset("/api/shop/cart"), {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ items, locale }),
        });
        if (!response.ok) throw new Error("request failed");
        const data = (await response.json()) as CartSummary;
        if (!cancelled) setSummary(data);
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(id);
    };
    // `key` stands for `items`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, locale]);

  return { summary, loading, error };
}
