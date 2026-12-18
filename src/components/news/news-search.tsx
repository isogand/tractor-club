"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { useUrlParams } from "@/src/hooks/use-url-params";

/** Search icon that expands into a text field. The URL (?q=) updates 400ms after typing stops. */
export function NewsSearch() {
  const t = useTranslations("news");
  const { get, set } = useUrlParams();
  const current = get("q") ?? "";
  const [value, setValue] = useState(current);
  const [open, setOpen] = useState(current !== "");
  const inputRef = useRef<HTMLInputElement>(null);

  // the address changed from outside (back button, "clear filters"): show it in the box
  useEffect(() => {
    setValue((v) => (v.trim() === current ? v : current));
  }, [current]);

  useEffect(() => {
    if (value.trim() === current) return;
    const id = setTimeout(() => set({ q: value.trim() }), 400);
    return () => clearTimeout(id);
  }, [value, current, set]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  if (!open) {
    return (
      <button
        type="button"
        aria-label={t("search")}
        aria-expanded={false}
        onClick={() => setOpen(true)}
        className="grid size-10 shrink-0 place-items-center rounded-lg border border-border transition-colors hover:bg-foreground/5"
      >
        <Search className="size-5" aria-hidden />
      </button>
    );
  }

  return (
    <div className="flex h-10 w-40 shrink-0 items-center gap-2 rounded-lg border border-border px-3 focus-within:border-foreground/40">
      <input
        ref={inputRef}
        type="text"
        role="searchbox"
        enterKeyHint="search"
        aria-label={t("search")}
        placeholder={t("searchPlaceholder")}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") set({ q: value.trim() });
        }}
        onBlur={() => {
          if (value.trim() === "") setOpen(false);
        }}
        className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
      />
      <Search className="size-5 shrink-0" aria-hidden />
    </div>
  );
}
