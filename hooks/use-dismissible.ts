"use client";

import { useCallback, useEffect, useState } from "react";

/** Remembers a dismissed widget for the current browser session. */
export function useDismissible(key: string) {
  const [dismissed, setDismissed] = useState(true); // hidden until we know

  useEffect(() => {
    try {
      setDismissed(sessionStorage.getItem(key) === "1");
    } catch {
      setDismissed(false);
    }
  }, [key]);

  const dismiss = useCallback(() => {
    setDismissed(true);
    try {
      sessionStorage.setItem(key, "1");
    } catch {
      /* storage unavailable: ignore */
    }
  }, [key]);

  return { dismissed, dismiss };
}
