"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

/**
 * Thin bar at the top of the page: starts when a link to another page of this site is clicked
 * (or a form is submitted with router.push - call `startRouteProgress()`), finishes when the new
 * page has arrived. Without it a slow page looks like nothing happened.
 */
const EVENT = "tc:route-start";
export const startRouteProgress = () => window.dispatchEvent(new Event(EVENT));

function Bar() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const [width, setWidth] = useState(0);
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stop = () => { if (timer.current) clearInterval(timer.current); timer.current = null; };

  useEffect(() => {
    const start = () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
      stop();
      setVisible(true);
      setWidth(8);
      timer.current = setInterval(() => setWidth((w) => (w < 90 ? w + (90 - w) * 0.08 : w)), 200);
    };
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const a = (event.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      start();
    };
    document.addEventListener("click", onClick);
    window.addEventListener(EVENT, start);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener(EVENT, start);
      stop();
    };
  }, []);

  // the new page is here
  useEffect(() => {
    stop();
    setWidth((w) => (w > 0 ? 100 : 0));
    hideTimer.current = setTimeout(() => { setVisible(false); setWidth(0); }, 250);
    return () => { if (hideTimer.current) clearTimeout(hideTimer.current); };
  }, [pathname, search]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-0.5"
      style={{ opacity: visible ? 1 : 0, transition: "opacity 200ms" }}
    >
      <div
        className="h-full bg-accent shadow-[0_0_10px_rgb(var(--accent))] rtl:ms-auto"
        style={{ width: `${width}%`, transition: "width 200ms ease-out" }}
      />
    </div>
  );
}

export function RouteProgress() {
  return (
    <Suspense fallback={null}>
      <Bar />
    </Suspense>
  );
}
