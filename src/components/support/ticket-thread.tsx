"use client";

import { Check, Loader2, Pencil, SendHorizontal, Trash2, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Skeleton } from "@/src/components/ui/skeleton";
import type { MessageDTO } from "@/src/lib/account/support-types";
import { ApiError, useCloseTicket, useDeleteMessage, useEditMessage, useSendMessage, useTicket } from "@/src/lib/queries/support";
import { cn } from "@/src/lib/utils";

const MAX = 2000;

/** One conversation: bubbles, composer, and edit / delete of your own messages. */
export function TicketThread({ ticketId, className }: { ticketId: number; className?: string }) {
  const t = useTranslations("account.support");
  const locale = useLocale();
  const { data, isPending, isError } = useTicket(ticketId);
  const send = useSendMessage(ticketId);
  const edit = useEditMessage(ticketId);
  const del = useDeleteMessage(ticketId);
  const close = useCloseTicket(ticketId);

  const [text, setText] = useState("");
  const [editing, setEditing] = useState<{ id: number; body: string } | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const count = data?.messages.length ?? 0;

  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }); }, [count]);

  const time = (iso: string) => new Date(iso).toLocaleTimeString(locale === "fa" ? "fa-IR" : "en-GB", { hour: "2-digit", minute: "2-digit" });
  const day = (iso: string) => new Date(iso).toLocaleDateString(locale === "fa" ? "fa-IR" : "en-GB", { day: "numeric", month: "long" });

  const reason = (e: unknown) => (e instanceof ApiError && ["too_old", "answered"].includes(e.code) ? t(`cannot.${e.code}`) : t("sendFailed"));

  async function submit(event: FormEvent) {
    event.preventDefault();
    const body = text.trim();
    if (!body || send.isPending) return;
    try { await send.mutateAsync(body); setText(""); } catch { toast.error(t("sendFailed")); }
  }

  async function saveEdit() {
    if (!editing) return;
    if (!editing.body.trim()) return;
    try { await edit.mutateAsync({ id: editing.id, body: editing.body.trim() }); setEditing(null); toast.success(t("edited")); }
    catch (e) { toast.error(reason(e)); }
  }

  if (isPending) return <div className={cn("space-y-3 p-4", className)}><Skeleton className="h-12 w-2/3" /><Skeleton className="ms-auto h-12 w-1/2" /><Skeleton className="h-12 w-3/5" /></div>;
  if (isError || !data) return <p className={cn("p-8 text-center text-sm text-muted-foreground", className)}>{t("loadFailed")}</p>;

  const { ticket, messages } = data;
  const closed = ticket.status === "closed";
  const lastAgent = messages.findLast((m) => m.sender === "agent")?.id ?? 0;

  const bubble = (m: MessageDTO) => {
    const mine = m.sender === "user";
    const changeable = mine && !m.deleted && m.id > lastAgent && !closed;
    const isEditing = editing?.id === m.id;
    return (
      <div key={m.id} className={cn("group flex max-w-[85%] flex-col", mine ? "items-end self-start" : "items-start self-end", m.sender === "system" && "max-w-full self-center")}>
        {m.sender === "system" ? (
          <p className="rounded-full bg-muted px-4 py-1.5 text-center text-xs leading-6 text-muted-foreground">{m.body}</p>
        ) : isEditing ? (
          <div className="w-72 max-w-full rounded-2xl border border-brand/60 bg-card p-2">
            <textarea autoFocus value={editing.body} maxLength={MAX} rows={3} dir="auto"
              onChange={(e) => setEditing({ id: m.id, body: e.target.value })}
              onKeyDown={(e) => { if (e.key === "Escape") setEditing(null); if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) void saveEdit(); }}
              className="w-full resize-none bg-transparent p-1 text-sm outline-none" />
            <div className="flex justify-end gap-1.5">
              <button type="button" onClick={() => setEditing(null)} aria-label={t("cancel")} className="grid size-8 place-items-center rounded-lg hover:bg-muted"><X className="size-4" /></button>
              <button type="button" onClick={saveEdit} disabled={edit.isPending || !editing.body.trim()} aria-label={t("save")} className="grid size-8 place-items-center rounded-lg bg-brand text-brand-foreground disabled:opacity-50">
                {edit.isPending ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
              </button>
            </div>
          </div>
        ) : m.deleted ? (
          <p className="rounded-2xl border border-dashed border-border px-3 py-2 text-xs italic text-muted-foreground">{t("deleted")}</p>
        ) : (
          <div className={cn("rounded-2xl px-3.5 py-2.5", mine ? "rounded-ss-sm bg-brand text-brand-foreground" : "rounded-se-sm bg-card text-card-foreground ring-1 ring-border")}>
            {!mine && <p className="mb-0.5 text-[11px] font-bold text-brand-text">{t("agent")}</p>}
            <p dir="auto" className="whitespace-pre-wrap break-words text-sm leading-7">{m.body}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[10px] opacity-70">
              <span>{day(m.createdAt)} · {time(m.createdAt)}</span>
              {m.editedAt && <span>· {t("editedTag")}</span>}
            </p>
          </div>
        )}
        {changeable && !isEditing && (
          <div className="mt-1 flex gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
            <button type="button" onClick={() => setEditing({ id: m.id, body: m.body })} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold text-muted-foreground hover:bg-muted hover:text-foreground">
              <Pencil className="size-3" aria-hidden />{t("edit")}
            </button>
            <button type="button" disabled={del.isPending} onClick={() => del.mutate(m.id, { onError: (e) => toast.error(reason(e)) })} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold text-muted-foreground hover:bg-muted hover:text-brand-text">
              <Trash2 className="size-3" aria-hidden />{t("delete")}
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      <div ref={listRef} className="flex flex-1 flex-col gap-3 overflow-y-auto p-4" aria-live="polite">{messages.map(bubble)}</div>
      {closed ? (
        <p className="border-t border-border px-4 py-3 text-center text-sm text-muted-foreground">{t("closedNote")}</p>
      ) : (
        <form onSubmit={submit} className="flex items-end gap-2 border-t border-border p-3">
          <textarea value={text} dir="auto" rows={1} maxLength={MAX} placeholder={t("placeholder")} aria-label={t("placeholder")}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void submit(e); } }}
            className="max-h-32 min-h-11 flex-1 resize-none rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-brand/60" />
          <button type="submit" disabled={!text.trim() || send.isPending} aria-label={t("send")}
            className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand text-brand-foreground transition-colors hover:bg-brand/90 disabled:opacity-50">
            {send.isPending ? <Loader2 className="size-5 animate-spin" /> : <SendHorizontal className="size-5 rtl:-scale-x-100" />}
          </button>
        </form>
      )}
      {!closed && (
        <button type="button" onClick={() => close.mutate()} disabled={close.isPending} className="border-t border-border px-4 py-2 text-xs font-bold text-muted-foreground hover:text-foreground">
          {t("closeTicket")}
        </button>
      )}
    </div>
  );
}
