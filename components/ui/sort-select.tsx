"use client";

import { ChevronDown } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

interface SortSelectProps {
  options: { value: string; label: string }[];
  /** Value used when the URL has no ?sort= (it is then left out of the URL) */
  defaultValue: string;
  /** Accessible name */
  label: string;
  param?: string;
  className?: string;
}

/** URL-driven sort dropdown. Changing it resets "Show more" (?limit=). */
export function SortSelect({
  options,
  defaultValue,
  label,
  param = "sort",
  className,
}: SortSelectProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = searchParams.get(param) ?? defaultValue;

  function change(value: string) {
    const next = new URLSearchParams(searchParams.toString());
    if (value === defaultValue) next.delete(param);
    else next.set(param, value);
    next.delete("limit");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  return (
    <div className={cn("relative", className)}>
      <select
        aria-label={label}
        value={current}
        onChange={(event) => change(event.target.value)}
        className="h-10 cursor-pointer appearance-none rounded-lg border border-border bg-transparent pe-10 ps-4 text-base text-foreground transition-colors hover:bg-foreground/5"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  );
}
