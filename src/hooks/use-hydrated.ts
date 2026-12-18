import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * false on the server AND during hydration, true afterwards.
 * Unlike useState+useEffect it stays correct when React hydrates a Suspense boundary late
 * (after the parent providers already ran their effects), which is what caused the mismatch.
 */
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
