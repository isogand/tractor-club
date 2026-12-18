"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { PaymentMethod } from "./delivery";

/** What the person picked so far in the checkout. Lives in this tab only (sessionStorage), gone when it is closed. */
export interface CheckoutState {
  addressId: number | null;
  deliveryDate: string | null;
  deliverySlot: string | null;
  paymentMethod: PaymentMethod;
  discountCode: string | null;
}

const KEY = "tc_checkout";
const empty: CheckoutState = { addressId: null, deliveryDate: null, deliverySlot: null, paymentMethod: "online", discountCode: null };
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: CheckoutState } = { raw: null, value: empty };

function read(): CheckoutState {
  let raw: string | null = null;
  try { raw = sessionStorage.getItem(KEY); } catch { /* blocked */ }
  if (raw === cache.raw) return cache.value;
  let value = empty;
  try { if (raw) value = { ...empty, ...(JSON.parse(raw) as Partial<CheckoutState>) }; } catch { /* broken JSON */ }
  cache = { raw, value };
  return value;
}

const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };

export function useCheckoutState() {
  const state = useSyncExternalStore(subscribe, read, () => empty);
  const update = useCallback((patch: Partial<CheckoutState>) => {
    try { sessionStorage.setItem(KEY, JSON.stringify({ ...read(), ...patch })); } catch { /* the choice just is not remembered */ }
    listeners.forEach((l) => l());
  }, []);
  const reset = useCallback(() => {
    try { sessionStorage.removeItem(KEY); } catch { /* ignore */ }
    listeners.forEach((l) => l());
  }, []);
  return { state, update, reset };
}
