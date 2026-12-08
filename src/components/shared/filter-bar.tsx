import type { ReactNode } from "react";

/**
 * Bar under the page banner: category tabs at the start, tools at the end.
 * It sticks under the header while the list scrolls, like on the live site.
 */
export function FilterBar({ children }: { children: ReactNode }) {
  return (
    <div className="sticky top-(--topbar-h) desktop:top-22 z-30 border-b border-border bg-background/95 backdrop-blur">
      <div className="page-container flex desktop:flex-row tablet:flex-row flex-col items-center justify-between gap-4">
        {children}
      </div>
    </div>
  );
}
