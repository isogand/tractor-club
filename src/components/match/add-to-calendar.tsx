"use client";

import { CalendarPlus, Download } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import { asset } from "@/src/lib/asset";
import { googleCalendarUrl } from "@/src/lib/calendar";
import { cn } from "@/src/lib/utils";
import type { Match } from "@/src/types";

/**
 * "Add to calendar" next to a match: Google opens a pre-filled page, everything else
 * (Apple, Outlook, phones) takes the .ics file, which also carries a 1-day and a 2-hour reminder.
 */
export function AddToCalendar({ match, className }: { match: Match; className?: string }) {
  const t = useTranslations("match");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const item = "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-start text-sm font-medium hover:bg-muted focus-visible:bg-muted";

  return (
    <div ref={root} className={cn("relative", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={t("calendar.label")}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-11 items-center gap-2 rounded-lg border border-border px-4 text-sm font-semibold transition-colors hover:bg-muted"
      >
        <CalendarPlus className="size-4 text-brand-text" aria-hidden />
        {t("calendar.add")}
      </button>

      {open && (
        <div id={menuId} className="absolute end-0 top-full z-20 mt-2 w-64 rounded-xl border border-border bg-card p-1.5 shadow-xl">
          <a
            href={googleCalendarUrl(match, t("club"))}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className={item}
          >
            <span aria-hidden className="grid size-6 place-items-center rounded bg-sky-500/15 text-xs font-black text-sky-500">G</span>
            {t("calendar.google")}
          </a>
          <a href={asset(`/api/matches/${encodeURIComponent(match.id)}/calendar?locale=${locale}`)} download onClick={() => setOpen(false)} className={item}>
            <Download className="size-5 text-muted-foreground" aria-hidden />
            {t("calendar.ics")}
          </a>
        </div>
      )}
    </div>
  );
}
