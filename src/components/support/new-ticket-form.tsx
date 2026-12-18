"use client";

import { Loader2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ticketCategories } from "@/src/lib/account/support-types";
import { useCreateTicket } from "@/src/lib/queries/support";

/** First message of a new conversation. `guest` asks how to reach the person, because they are not signed in. */
export function NewTicketForm({ guest = false, onCreated }: { guest?: boolean; onCreated?: (r: { id: number; code: string }) => void }) {
  const t = useTranslations("account.support");
  const locale = useLocale();
  const create = useCreateTicket();
  const [category, setCategory] = useState("general");
  const [subject, setSubject] = useState("");
  const [contact, setContact] = useState("");
  const [body, setBody] = useState("");
  const [done, setDone] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!body.trim() || create.isPending) return;
    try {
      const r = await create.mutateAsync({ body: body.trim(), subject: subject.trim(), category, locale, contact: guest ? contact.trim() : undefined });
      setBody(""); setSubject("");
      if (guest) setDone(r.code);
      onCreated?.(r);
    } catch { toast.error(t("sendFailed")); }
  }

  if (done) return <p className="rounded-xl bg-emerald-500/10 p-4 text-sm leading-7 text-emerald-500">{t("guestSent", { code: done })}</p>;

  const field = "h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-brand/60";
  return (
    <form onSubmit={submit} className="space-y-3">
      {guest && <input value={contact} onChange={(e) => setContact(e.target.value)} required minLength={5} dir="ltr" placeholder={t("contact")} aria-label={t("contact")} className={field} />}
      {!guest && (
        <div className="grid gap-3 tablet:grid-cols-2">
          <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label={t("category")} className={field}>
            {ticketCategories.map((c) => <option key={c} value={c}>{t(`categories.${c}`)}</option>)}
          </select>
          <input value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={120} placeholder={t("subject")} aria-label={t("subject")} className={field} />
        </div>
      )}
      <textarea value={body} onChange={(e) => setBody(e.target.value)} required rows={5} maxLength={2000} dir="auto" placeholder={t("placeholder")} aria-label={t("placeholder")}
        className="w-full resize-y rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-brand/60" />
      <button type="submit" disabled={create.isPending || !body.trim()} className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-6 text-sm font-bold text-brand-foreground hover:bg-brand/90 disabled:opacity-50">
        {create.isPending && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {t("send")}
      </button>
    </form>
  );
}
