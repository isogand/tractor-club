"use client";

import { useSearchParams } from "next/navigation";
import { usePathname, useRouter } from "@/src/i18n/navigation";
import { cn } from "@/src/lib/utils";

interface CategoryTabsProps {
  options: { value: string; label: string }[];
  allLabel: string;
  /** Query-string key; the filter lives in the URL so it is shareable. */
  param?: string;
  ariaLabel: string;
  className?: string;
}

/** URL-driven tabs ("All / Adults / Club …"). Wrap the page section in <Suspense> because of useSearchParams. */
export function CategoryTabs({
  options,
  allLabel,
  param = "category",
  ariaLabel,
  className,
}: CategoryTabsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = searchParams.get(param) ?? "all";

  function select(value: string) {
    const next = new URLSearchParams(searchParams.toString());
    if (value === "all") next.delete(param);
    else next.set(param, value);
    next.delete("page");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const items = [{ value: "all", label: allLabel }, ...options];

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "flex gap-6 overflow-x-auto border-b border-border",
        className,
      )}
    >
      {items.map((item) => {
        const active = current === item.value;
        return (
          <button
            key={item.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => select(item.value)}
            className={cn(
              "relative shrink-0 py-4 text-base transition-colors",
              active
                ? "font-semibold text-brand-text after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-brand"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
