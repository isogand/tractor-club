"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

interface SortSelectProps {
  options: { value: string; label: string }[];
  defaultValue: string;
  label: string;
  param?: string;
  className?: string;
}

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

  const [isOpen, setIsOpen] = useState(false);
  const current = searchParams.get(param) ?? defaultValue;
  const selectedOption = options.find(
    (option) => option.value === current,
  );

  function change(value: string) {
    const next = new URLSearchParams(searchParams.toString());

    if (value === defaultValue) next.delete(param);
    else next.set(param, value);

    next.delete("limit");

    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, {
      scroll: false,
    });

    setIsOpen(false);
  }

  return (
    <div className={cn("relative w-full tablet:w-auto", className)}>
      <button
        type="button"
        aria-label={label}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex h-11 w-full items-center justify-between gap-3 rounded-lg border border-border bg-background px-4 text-sm text-foreground transition-colors hover:bg-foreground/5 tablet:h-10 tablet:min-w-40 tablet:text-base"
      >
        <span className="truncate">
          {selectedOption?.label ?? label}
        </span>

        <ChevronDown
          aria-hidden
          size={18}
          className={cn(
            "shrink-0 transition-transform duration-200",
            isOpen && "rotate-180",
          )}
        />
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close sort menu"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />

          <div
            className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-lg border border-border bg-background shadow-lg"
            role="listbox"
            aria-label={label}
          >
            {options.map((option) => {
              const isSelected = option.value === current;

              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => change(option.value)}
                  className={cn(
                    "w-full px-4 py-3 text-start text-sm transition-colors",
                    isSelected
                      ? "bg-muted font-semibold text-brand-text"
                      : "text-foreground hover:bg-muted",
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}