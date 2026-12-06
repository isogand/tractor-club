"use client";

import { Megaphone, Users, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Skeleton } from "@/src/components/ui/skeleton";
import { formatDate, formatNumber } from "@/src/lib/format";
import { cn } from "@/src/lib/utils";
import type { RegistrationSlot, RegistrationStatus } from "@/src/types/academy";

interface TrialScheduleDialogProps {
  open: boolean;
  onClose: () => void;
  /** null = still loading (shows skeleton rows) */
  slots: RegistrationSlot[] | null;
}

const statusDot: Record<RegistrationStatus, string> = {
  open: "bg-win",
  upcoming: "bg-accent",
  closed: "bg-muted-foreground",
};

/**
 * Modal with the registration windows per age group.
 * Native <dialog>: the browser gives the focus trap, Escape and the backdrop.
 */
export function TrialScheduleDialog({
  open,
  onClose,
  slots,
}: TrialScheduleDialogProps) {
  const t = useTranslations("academyPage");
  const locale = useLocale();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const day = (iso: string) =>
    formatDate(iso, locale, { day: "numeric", month: "long" });

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="schedule-title"
      onClose={onClose}
      // a click on the backdrop reports the <dialog> itself as the target
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-175 overflow-y-auto rounded-2xl bg-card p-0 text-card-foreground backdrop:bg-black/70"
    >
      <div className="relative px-5 pb-8 pt-10 tablet:px-14">
        <button
          type="button"
          onClick={onClose}
          aria-label={t("close")}
          className="absolute end-4 top-4 grid size-10 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
        >
          <X className="size-5" aria-hidden />
        </button>

        <div className="mx-auto grid size-26 place-items-center rounded-full bg-brand/10 text-brand-text">
          <Megaphone className="size-12" aria-hidden />
        </div>

        <h2
          id="schedule-title"
          className="mt-8 text-center text-2xl font-black"
        >
          {t("scheduleTitle")}
        </h2>
        <p className="mt-3 text-center text-sm leading-relaxed text-muted-foreground">
          {t("scheduleDescription")}
        </p>

        <ul className="mt-8 space-y-3">
          {slots === null &&
            Array.from({ length: 3 }, (_, index) => (
              <li
                key={index}
                className="flex items-center gap-4 rounded-xl border border-border p-4"
              >
                <Skeleton className="size-14 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-3 w-14" />
                </div>
              </li>
            ))}

          {slots?.length === 0 && (
            <li className="py-8 text-center text-muted-foreground">
              {t("scheduleEmpty")}
            </li>
          )}

          {slots?.map((slot) => (
            <li
              key={slot.id}
              className={cn(
                "flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-border bg-background p-4",
                slot.status === "closed" && "opacity-60",
              )}
            >
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-brand/10 text-brand-text">
                <Users className="size-6" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-bold">{slot.ageGroup}</p>
                <p className="text-sm text-muted-foreground">
                  {t("slotRange", {
                    from: day(slot.opensAt),
                    to: day(slot.closesAt),
                  })}
                </p>
              </div>
              <div className="shrink-0 space-y-1 text-end text-sm">
                <p className="text-muted-foreground">
                  {t("slotCapacity", {
                    count: formatNumber(slot.capacity, locale),
                  })}
                </p>
                <p className="inline-flex items-center gap-1.5 font-medium">
                  <span
                    aria-hidden
                    className={cn(
                      "size-2 rounded-full",
                      statusDot[slot.status],
                    )}
                  />
                  {t(`status.${slot.status}`)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
