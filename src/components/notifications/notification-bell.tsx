"use client";

import { Bell, CheckCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { useAuthUser } from "@/src/components/auth/auth-provider";
import { Skeleton } from "@/src/components/ui/skeleton";
import { Link } from "@/src/i18n/navigation";
import { formatNumber } from "@/src/lib/format";
import { useMarkRead, useNotifications, useUnreadCount } from "@/src/lib/queries/notifications";
import { NotificationItem } from "./notification-item";

/** Bell in the header: red number of unread messages, and a small panel with the latest ones. */
export function NotificationBell() {
  const t = useTranslations("account.notifications");
  const locale = useLocale();
  const user = useAuthUser();
  const [open, setOpen] = useState(false);

  const signedIn = Boolean(user?.profileCompletedAt);
  const { data: unread = 0 } = useUnreadCount(user?.unread ?? 0, signedIn);
  const list = useNotifications(undefined, signedIn && open);
  const markRead = useMarkRead();

  if (!signedIn) return null;

  const items = (list.data?.pages[0]?.items ?? []).slice(0, 6);

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={unread ? t("bellLabelUnread", { count: unread }) : t("bellLabel")}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="relative grid size-11 place-items-center rounded-full hover:bg-white/10"
      >
        <Bell className="size-5" aria-hidden />
        {unread > 0 && (
          <span aria-hidden className="absolute end-1 top-1 grid min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold leading-5 text-accent-foreground">
            {unread > 99 ? "99+" : formatNumber(unread, locale)}
          </span>
        )}
      </button>

      {open && (
        <>
          <button type="button" aria-label={t("close")} className="fixed inset-0 z-40 cursor-default" onClick={() => setOpen(false)} tabIndex={-1} />
          <div
            role="dialog"
            aria-label={t("title")}
            className="absolute end-0 top-full z-50 mt-2 w-[min(24rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <p className="text-sm font-black">{t("title")}</p>
              {unread > 0 && (
                <button type="button" onClick={() => markRead.mutate({ all: true })} className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-text hover:underline">
                  <CheckCheck className="size-4" aria-hidden />
                  {t("markAll")}
                </button>
              )}
            </div>

            <ul className="max-h-[26rem] overflow-y-auto">
              {list.isPending
                ? Array.from({ length: 3 }, (_, i) => (
                    <li key={i} className="flex gap-3 px-4 py-3.5">
                      <Skeleton className="size-10 rounded-xl" />
                      <div className="flex-1 space-y-2"><Skeleton className="h-4 w-2/3" /><Skeleton className="h-3 w-full" /></div>
                    </li>
                  ))
                : items.map((n) => (
                    <NotificationItem
                      key={n.id}
                      item={n}
                      compact
                      locale={locale}
                      onOpen={(item) => { if (!item.read) markRead.mutate({ ids: [item.id] }); setOpen(false); }}
                    />
                  ))}
              {list.isSuccess && items.length === 0 && <li className="px-4 py-10 text-center text-sm text-muted-foreground">{t("empty")}</li>}
            </ul>

            <Link href="/profile/notifications" onClick={() => setOpen(false)} className="block border-t border-border px-4 py-3 text-center text-sm font-bold text-brand-text hover:bg-muted/60">
              {t("seeAll")}
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
