"use client";

import { useEffect } from "react";
import { useCart } from "./cart-provider";

/** Empties the cart once an order is paid. Renders nothing. */
export function ClearCart() {
  const { clear, ready } = useCart();
  useEffect(() => {
    if (ready) clear();
    // clear is stable enough for a one-time call
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);
  return null;
}
