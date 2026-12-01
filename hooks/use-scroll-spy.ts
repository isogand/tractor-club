"use client";

import { useEffect, useState } from "react";

/**
 * Returns the id of the section currently under the sticky header.
 * The observed band starts `offset` px below the top and ends at 40% of the
 * viewport, so a tab only switches once its section really reaches the header.
 */
export function useScrollSpy(ids: string[], offset = 140) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join(",");

  useEffect(() => {
    const elements = key
      .split(",")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: `-${offset}px 0px -60% 0px` },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [key, offset]);

  return active;
}
