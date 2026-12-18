"use client";

import { BellOff, CheckCheck, Loader2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { Skeleton } from "@/src/components/ui/skeleton";
import { useRouter } from "@/src/i18n/navigation";
import type { NotificationType } from "@/src/lib/account/notifications-types";
import { useDeleteNotification, useMarkRead, useNotifications } from "@/src/lib/queries/notifications";
import { cn } from "@/src/lib/utils";
import { NotificationItem } from "./notification-item";

const tabs: { key: string; types?: NotificationType[] }[] = [
  { key: "all" },
  { key: "order", types: ["order"] },
  { key: "support", types: ["support"] },
  { key: "content", types: ["news", "video", "gallery", "live"] },
  { key: "match", types: ["match"] },
  { key: "promo", types: ["promo", "system"] },
];

export function NotificationsPage() {
  const t = useTranslations("account.notifications");
  const locale = useLocale();
  const router = useRouter();
  const [tab, setTab] = useState("all");
  const types = useMemo(() => tabs.find((x) => x.key === tab)?.types, [tab]);

  const list = useNotifications(types);
  const markRead = useMarkRead();
  const remove = useDeleteNotification();

  const items = list.data?.pages.flatMap((p) => p.items) ?? [];
  const unread = list.data?.pages[0]?.unread ?? 0;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{unread ? t("unreadCount", { count: unread }) : t("allRead")}</p>
        </div>
        <button
          type="button"
          disabled={!unread || markRead.isPending}
          onClick={() => markRead.mutate({ all: true })}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-border px-4 text-sm font-bold transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
        >
          {markRead.isPending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <CheckCheck className="size-4" aria-hidden />}
          {t("markAll")}
        </button>
      </div>

      <div role="tablist" aria-label={t("title")} className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {tabs.map((x) => (
          <button
            key={x.key}
            role="tab"
            aria-selected={tab === x.key}
            onClick={() => setTab(x.key)}
            className={cn(
              "h-10 shrink-0 rounded-full border px-5 text-sm font-bold transition-colors",
              tab === x.key ? "border-foreground bg-foreground text-background" : "border-border bg-card hover:bg-muted",
            )}
          >
            {t(`tabs.${x.key}`)}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card text-card-foreground">
        {list.isPending ? (
          <ul aria-busy>
            {Array.from({ length: 5 }, (_, i) => (
              <li key={i} className="flex gap-3 border-b border-border/70 px-4 py-4 last:border-0">
                <Skeleton className="size-10 rounded-xl" />
                <div className="flex-1 space-y-2"><Skeleton className="h-4 w-1/2" /><Skeleton className="h-3 w-3/4" /></div>
              </li>
            ))}
          </ul>
        ) : list.isError ? (
          <div className="p-12 text-center">
            <p className="text-sm text-muted-foreground">{t("loadFailed")}</p>
            <button onClick={() => list.refetch()} className="mt-4 h-10 rounded-xl bg-brand px-5 text-sm font-bold text-brand-foreground">{t("retry")}</button>
          </div>
        ) : items.length === 0 ? (
          <div className="grid place-items-center gap-3 p-14 text-center">
            <span className="grid size-16 place-items-center rounded-full bg-muted text-muted-foreground"><BellOff className="size-7" aria-hidden /></span>
            <p className="text-sm text-muted-foreground">{t("empty")}</p>
          </div>
        ) : (
          <ul>
            {items.map((n) => (
              <NotificationItem
                key={n.id}
                item={n}
                locale={locale}
                deleteLabel={t("delete")}
                onOpen={(item) => { if (!item.read) markRead.mutate({ ids: [item.id] }); if (!item.href) router.refresh(); }}
                onDelete={(item) => remove.mutate(item.id)}
              />
            ))}
          </ul>
        )}
      </div>

      {list.hasNextPage && (
        <div className="mt-6 flex justify-center">
          <button
            onClick={() => list.fetchNextPage()}
            disabled={list.isFetchingNextPage}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-border px-6 text-sm font-bold hover:bg-muted disabled:opacity-60"
          >
            {list.isFetchingNextPage && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {t("more")}
          </button>
        </div>
      )}
    </div>
  );
}
