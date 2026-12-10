"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

/** Registration terms in a native <dialog> (focus trap, Escape and backdrop come from the browser). */
export function TermsDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const t = useTranslations("auth");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const items = t.raw("termsItems") as string[];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="terms-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-4xl flex-col overflow-hidden rounded-xl bg-white p-0 text-black backdrop:bg-black/60 open:flex"
    >
      <div className="flex items-start justify-between gap-4 px-6 pb-4 pt-6">
        <h2 id="terms-title" className="text-2xl font-extrabold">
          {t("termsTitle")}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t("close")}
          className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-neutral-100"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>

      <div className="overflow-y-auto px-6 pb-6">
        <p className="text-lg font-bold leading-9">{t("termsIntro")}</p>
        <ul className="mt-3 list-disc space-y-2 ps-6 text-[15px] leading-8">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="border-t border-black px-6 py-4">
        <button
          type="button"
          onClick={onClose}
          className="mx-auto block h-12 w-full max-w-80 rounded-sm bg-brand font-semibold text-brand-foreground hover:bg-brand/90"
        >
          {t("termsConfirm")}
        </button>
      </div>
    </dialog>
  );
}