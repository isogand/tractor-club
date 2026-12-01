"use client";

import { useEffect, useState } from "react";

/** Returns null until mounted (avoids a server/client hydration mismatch). */
export function useCountdown(target: string | Date) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (now === null) return null;

  const diff = Math.max(0, new Date(target).getTime() - now);
  const total = Math.floor(diff / 1000);
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor((total % 86_400) / 3_600),
    minutes: Math.floor((total % 3_600) / 60),
    seconds: total % 60,
    isOver: diff === 0,
  };
}
