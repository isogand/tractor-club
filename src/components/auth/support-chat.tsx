"use client";

import { Headset, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useAuthUser } from "@/src/components/auth/auth-provider";
import { NewTicketForm } from "@/src/components/support/new-ticket-form";
import { TicketThread } from "@/src/components/support/ticket-thread";
import { Skeleton } from "@/src/components/ui/skeleton";
import { Link } from "@/src/i18n/navigation";
import { useTickets } from "@/src/lib/queries/support";

/**
 * The support panel (bottom corner on desktop, full screen on phones), backed by the real ticket API.
 * Signed in: continues your latest open conversation, or starts one. Not signed in: a short contact form.
 */
export function SupportChat({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations("account.support");
  const user = useAuthUser();
  const signedIn = Boolean(user?.profileCompletedAt);
  const tickets = useTickets(signedIn && open);
  const [forced, setForced] = useState<number | "new" | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const latestOpen = tickets.data?.find((x) => x.status !== "closed");
  const ticketId = forced === "new" ? null : typeof forced === "number" ? forced : (latestOpen?.id ?? null);

  return (
    <section role="dialog" aria-label={t("chatTitle")}
      className="fixed inset-0 z-[110] flex flex-col overflow-hidden bg-background text-foreground shadow-2xl md:inset-auto md:bottom-6 md:end-6 md:h-[min(41rem,calc(100dvh-3rem))] md:w-[24rem] md:rounded-2xl md:border md:border-border">
      <header className="flex items-center gap-3 bg-brand px-4 py-3 text-white">
        <span className="grid size-10 place-items-center rounded-full bg-white/15"><Headset className="size-5" aria-hidden /></span>
        <p className="min-w-0 flex-1 truncate text-[15px] font-bold">{t("chatTitle")}</p>
        <button type="button" onClick={onClose} aria-label={t("cancel")} className="grid size-8 place-items-center rounded-full hover:bg-white/10"><X className="size-5" aria-hidden /></button>
      </header>

      {!signedIn ? (
        <div className="flex-1 overflow-y-auto p-4">
          <p className="mb-4 text-sm leading-7 text-muted-foreground">{t("loginHint")}</p>
          <NewTicketForm guest />
        </div>
      ) : tickets.isPending ? (
        <div className="space-y-3 p-4"><Skeleton className="h-12 w-2/3" /><Skeleton className="ms-auto h-12 w-1/2" /></div>
      ) : ticketId === null ? (
        <div className="flex-1 overflow-y-auto p-4"><NewTicketForm onCreated={(r) => setForced(r.id)} /></div>
      ) : (
        <TicketThread ticketId={ticketId} className="flex-1" />
      )}

      {signedIn && (
        <footer className="flex items-center justify-between border-t border-border px-4 py-2 text-xs font-bold">
          <button type="button" onClick={() => setForced("new")} className="text-brand-text hover:underline">{t("new")}</button>
          <Link href="/profile/support" onClick={onClose} className="text-muted-foreground hover:text-foreground">{t("history")}</Link>
        </footer>
      )}
    </section>
  );
}
