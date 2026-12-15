"use client";

import { useEffect } from "react";
import { asset } from "@/src/lib/asset";

/** Tells the server this product page was really opened (for "recently viewed" and the view counter). */
export function TrackView({ productId }: { productId: number }) {
  useEffect(() => {
    fetch(asset("/api/shop/views"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ productId }),
      keepalive: true,
    }).catch(() => {});
  }, [productId]);

  return null;
}
