"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { MAX_CART_LINES, MAX_QTY } from "@/src/lib/shop/constants";
import type { CartItem } from "@/src/types";

const KEY = "tc_cart";

interface CartContextValue {
  items: CartItem[];
  /** Total number of pieces */
  count: number;
  /** false until the cart has been read from the browser (server and first render are empty) */
  ready: boolean;
  add: (item: CartItem) => void;
  setQty: (productId: number, size: string, qty: number) => void;
  remove: (productId: number, size: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

/** Keeps only well-formed lines (the storage can be edited by hand) */
function sanitize(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (item): item is CartItem =>
        Number.isInteger(item?.productId) &&
        typeof item?.size === "string" &&
        Number.isInteger(item?.qty) &&
        item.qty > 0,
    )
    .slice(0, MAX_CART_LINES)
    .map((item) => ({ ...item, qty: Math.min(item.qty, MAX_QTY) }));
}

function read(raw: string | null): CartItem[] {
  try {
    return raw ? sanitize(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

/**
 * The cart lives in the browser (localStorage): only product ids, sizes and quantities.
 * Names, prices and stock are always read from the server, so nothing in here can change a price.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(read(localStorage.getItem(KEY)));
    setReady(true);

    // another tab changed the cart
    const onStorage = (event: StorageEvent) => {
      if (event.key === KEY) setItems(read(event.newValue));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const update = useCallback((change: (current: CartItem[]) => CartItem[]) => {
    setItems((current) => {
      const next = change(current);
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // private mode / full storage: the cart still works until the page is closed
      }
      return next;
    });
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      ready,
      count: items.reduce((sum, item) => sum + item.qty, 0),
      add: (item) =>
        update((current) => {
          const same = current.find(
            (line) =>
              line.productId === item.productId && line.size === item.size,
          );
          if (same) {
            return current.map((line) =>
              line === same
                ? { ...line, qty: Math.min(MAX_QTY, line.qty + item.qty) }
                : line,
            );
          }
          return [
            ...current,
            { ...item, qty: Math.min(MAX_QTY, item.qty) },
          ].slice(0, MAX_CART_LINES);
        }),
      setQty: (productId, size, qty) =>
        update((current) =>
          current.map((line) =>
            line.productId === productId && line.size === size
              ? { ...line, qty: Math.max(1, Math.min(MAX_QTY, qty)) }
              : line,
          ),
        ),
      remove: (productId, size) =>
        update((current) =>
          current.filter(
            (line) => !(line.productId === productId && line.size === size),
          ),
        ),
      clear: () => update(() => []),
    }),
    [items, ready, update],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside <CartProvider>");
  return context;
}
