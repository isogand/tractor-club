"use client";

import { Trash2 } from "lucide-react";
import { Link } from "@/src/i18n/navigation";
import type { NotificationDTO } from "@/src/lib/account/notifications-types";
import { formatRelativeTime } from "@/src/lib/format";
import { cn } from "@/src/lib/utils";
import { NotificationIcon } from "./notification-icon";

/** One row: icon, title, text, time, and a small action button. Unread rows are tinted. */
export function NotificationItem({
  item,
  locale,
  onOpen,
  onDelete,
  compact = false,
  deleteLabel,
}: {
  item: NotificationDTO;
  locale: string;
  onOpen: (item: NotificationDTO) => void;
  onDelete?: (item: NotificationDTO) => void;
  compact?: boolean;
  deleteLabel?: string;
}) {
  const body = (
    <>
      <NotificationIcon type={item.type} />
      <div className="min-w-0 flex-1">
        <p className={cn("text-sm leading-6", item.read ? "font-medium" : "font-bold")}>{item.title}</p>
        {item.body && <p className={cn("mt-0.5 text-xs leading-6 text-muted-foreground", compact ? "line-clamp-1" : "line-clamp-2")}>{item.body}</p>}
        <time dateTime={item.createdAt} suppressHydrationWarning className="mt-1 block text-[11px] text-muted-foreground">
          {formatRelativeTime(item.createdAt, locale)}
        </time>
      </div>
    </>
  );

  const row = cn(
    "group relative flex items-start gap-3 px-4 py-3.5 transition-colors",
    item.read ? "hover:bg-muted/60" : "bg-brand/[0.06] hover:bg-brand/10",
  );

  return (
    <li className="relative border-b border-border/70 last:border-b-0">
      {item.href ? (
        <Link href={item.href} onClick={() => onOpen(item)} className={row}>
          {body}
          {!compact && item.action && (
            <span className="mt-1 hidden shrink-0 rounded-full border border-foreground/25 px-3.5 py-1 text-xs font-bold group-hover:border-brand group-hover:text-brand-text tablet:inline-block">
              {item.action}
            </span>
          )}
          {!item.read && <span aria-hidden className="absolute inset-y-0 start-0 w-1 bg-brand" />}
        </Link>
      ) : (
        <button type="button" onClick={() => onOpen(item)} className={cn(row, "w-full text-start")}>
          {body}
          {!item.read && <span aria-hidden className="absolute inset-y-0 start-0 w-1 bg-brand" />}
        </button>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={() => onDelete(item)}
          aria-label={deleteLabel}
          className="absolute end-3 top-3 grid size-8 place-items-center rounded-lg text-muted-foreground opacity-0 transition hover:bg-muted hover:text-brand-text focus-visible:opacity-100 group-hover:opacity-100 [li:hover_&]:opacity-100"
        >
          <Trash2 className="size-4" aria-hidden />
        </button>
      )}
    </li>
  );
}
