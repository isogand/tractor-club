"use client";

import { ChevronLeft, Headset, Plus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Skeleton } from "@/src/components/ui/skeleton";
import { Link, useRouter } from "@/src/i18n/navigation";
import { formatRelativeTime } from "@/src/lib/format";
import { useTickets } from "@/src/lib/queries/support";
import { cn } from "@/src/lib/utils";
import { NewTicketForm } from "./new-ticket-form";

const tone = { open: "bg-sky-500/15 text-sky-500", answered: "bg-emerald-500/15 text-emerald-500", closed: "bg-muted text-muted-foreground" } as const;

/** "Support history": every conversation the person ever had, newest first. */
export function SupportHistory() {
  const t = useTranslations("account.support");
  const locale = useLocale();
  const router = useRouter();
  const { data, isPending, isError, refetch } = useTickets();
  const [creating, setCreating] = useState(false);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-3xl font-black">{t("title")}</h1><p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p></div>
        <button onClick={() => setCreating((v) => !v)} className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-bold text-brand-foreground hover:bg-brand/90">
          <Plus className="size-4" aria-hidden />{t("new")}
        </button>
      </div>

      {creating && (
        <div className="mb-6 rounded-2xl border border-border bg-card p-5">
          <NewTicketForm onCreated={(r) => router.push(`/profile/support/${r.id}`)} />
        </div>
      )}

      {isPending ? (
        <div className="space-y-3" aria-busy>{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
      ) : isError ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center"><p className="text-sm text-muted-foreground">{t("loadFailed")}</p><button onClick={() => refetch()} className="mt-4 h-10 rounded-xl bg-brand px-5 text-sm font-bold text-brand-foreground">{t("retry")}</button></div>
      ) : data.length === 0 ? (
        <div className="grid place-items-center gap-3 rounded-2xl border border-border bg-card p-14 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-muted text-muted-foreground"><Headset className="size-7" aria-hidden /></span>
          <p className="text-sm text-muted-foreground">{t("empty")}</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {data.map((tk) => (
            <li key={tk.id}>
              <Link href={`/profile/support/${tk.id}`} className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-brand/50">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-black">{tk.subject}</span>
                    <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-bold", tone[tk.status])}>{t(`status.${tk.status}`)}</span>
                    {tk.unreadFromAgent > 0 && <span className="size-2 rounded-full bg-brand" aria-label={t("newReply")} />}
                  </div>
                  {tk.lastMessage && <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{tk.lastMessage}</p>}
                  <p className="mt-1.5 text-[11px] text-muted-foreground">
                    <span dir="ltr">{tk.code}</span> · {t(`categories.${tk.category}`)} · <time suppressHydrationWarning dateTime={tk.lastMessageAt}>{formatRelativeTime(tk.lastMessageAt, locale)}</time>
                  </p>
                </div>
                <ChevronLeft className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-1 ltr:rotate-180 ltr:group-hover:translate-x-1" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
