"use client";

import { useEffect } from "react";
import { asset } from "@/src/lib/asset";

/** Registers the service worker once (needed for "install" and for push). Renders nothing. */
export function PwaRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register(asset("/sw.js"), { scope: asset("/") }).catch(() => {
      /* http (not localhost) or a blocked browser: the site just works without it */
    });
  }, []);
  return null;
}
