"use client";

import { Check, Copy, Gift, Ticket, Trophy } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/src/components/ui/button";
import { Link, useRouter } from "@/src/i18n/navigation";
import { asset } from "@/src/lib/asset";
import { COUPON_REWARDS } from "@/src/lib/fan/levels";
import type { RewardsState } from "@/src/lib/fan/rewards";
import { formatDate, formatNumber } from "@/src/lib/format";
import { formatToman } from "@/src/lib/shop/constants";
import { cn } from "@/src/lib/utils";

async function post(path: string, body: unknown) {
  const res = await fetch(asset(path), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  return (await res.json().catch(() => ({ ok: false, reason: "failed" }))) as { ok: boolean; reason?: string; code?: string };
}

/** Spend points: discount codes and ticket-draw entries, plus the codes and entries the fan already has. */
export function RewardsView({ state }: { state: RewardsState }) {
  const t = useTranslations("rewards");
  const locale = useLocale();
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const n = (v: number) => formatNumber(v, locale);

  const fail = (reason?: string) => toast.error(t(`errors.${reason && ["not_enough_points", "closed", "limit", "no_draw", "unknown_reward"].includes(reason) ? reason : "failed"}`));

  async function redeem(key: string) {
    if (busy) return;
    setBusy(key);
    const r = await post("/api/fan/rewards/redeem", { key });
    setBusy(null);
    if (!r.ok) return fail(r.reason);
    toast.success(t("redeemed", { code: r.code ?? "" }));
    router.refresh();
  }

  async function enter(drawId: number) {
    if (busy) return;
    setBusy(`draw:${drawId}`);
    const r = await post("/api/fan/draws/enter", { drawId });
    setBusy(null);
    if (!r.ok) return fail(r.reason);
    toast.success(t("entered"));
    router.refresh();
  }

  async function copy(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      /* the code is on screen: it can be copied by hand */
    }
  }

  const ended = (iso: string) => new Date(iso).getTime() <= Date.now();

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black">{t("title")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <p className="rounded-2xl border border-border bg-card px-6 py-3 text-center">
          <span className="block text-3xl font-black tabular-nums">{n(state.balance)}</span>
          <span className="text-xs text-muted-foreground">{t("balance")}</span>
        </p>
      </header>

      {/* discount codes */}
      <section aria-labelledby="coupons-title">
        <h2 id="coupons-title" className="mb-4 flex items-center gap-2 text-xl font-black">
          <Gift className="size-5 text-brand-text" aria-hidden />
          {t("couponsTitle")}
        </h2>
        <ul className="grid gap-4 tablet:grid-cols-2">
          {COUPON_REWARDS.map((r) => {
            const can = state.balance >= r.cost;
            return (
              <li key={r.key} className="flex flex-col rounded-2xl border border-border bg-card p-5">
                <p className="text-2xl font-black">{t("couponTitle", { value: n(r.value) })}</p>
                <p className="mt-2 flex-1 text-sm leading-7 text-muted-foreground">
                  {t("couponDesc", { max: formatToman(r.maxDiscount, locale), min: formatToman(r.minSubtotal, locale), days: n(r.validDays) })}
                </p>
                <Button className="mt-4 w-full" disabled={!can || busy !== null} loading={busy === r.key} onClick={() => redeem(r.key)}>
                  {can ? t("redeem", { cost: n(r.cost) }) : t("missing", { points: n(r.cost - state.balance) })}
                </Button>
              </li>
            );
          })}
        </ul>

        {state.coupons.length > 0 && (
          <div className="mt-6">
            <h3 className="mb-3 font-bold">{t("myCodes")}</h3>
            <ul className="divide-y divide-border rounded-xl border border-border">
              {state.coupons.map((c) => (
                <li key={c.code} className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
                  <code dir="ltr" className={cn("rounded-md bg-muted px-2 py-1 font-mono font-bold tracking-wider", c.status !== "ready" && "line-through opacity-60")}>
                    {c.code}
                  </code>
                  <span className="text-xs text-muted-foreground">
                    {c.status === "ready" && c.expiresAt ? t("validUntil", { date: formatDate(c.expiresAt, locale, { day: "numeric", month: "long" }) }) : t(`status.${c.status}`)}
                  </span>
                  {c.status === "ready" && (
                    <span className="ms-auto flex items-center gap-2">
                      <button type="button" onClick={() => copy(c.code)} aria-label={t("copy")} className="grid size-9 place-items-center rounded-lg hover:bg-muted">
                        {copied === c.code ? <Check className="size-4 text-win" /> : <Copy className="size-4" />}
                      </button>
                      <Link href="/cart" className="text-xs font-bold text-brand-text hover:underline">{t("useIt")}</Link>
                    </span>
                  )}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-muted-foreground">{t("codeHint")}</p>
          </div>
        )}
      </section>

      {/* ticket draws */}
      <section aria-labelledby="draws-title">
        <h2 id="draws-title" className="mb-4 flex items-center gap-2 text-xl font-black">
          <Ticket className="size-5 text-brand-text" aria-hidden />
          {t("drawsTitle")}
        </h2>
        {state.draws.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">{t("noDraws")}</p>
        ) : (
          <ul className="grid gap-4 tablet:grid-cols-2">
            {state.draws.map((d) => {
              const over = d.drawnAt !== null || ended(d.endsAt);
              const full = d.myEntries >= d.maxEntries;
              const can = !over && !full && state.balance >= d.costPerEntry;
              return (
                <li key={d.id} className="flex flex-col rounded-2xl border border-border bg-card p-5">
                  <p className="text-lg font-black">{locale === "fa" ? d.titleFa : d.titleEn}</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {d.drawnAt
                      ? t("drawn")
                      : over
                        ? t("waitingDraw")
                        : t("endsAt", { date: formatDate(d.endsAt, locale, { day: "numeric", month: "long" }) })}
                    {" · "}
                    {t("winnersCount", { count: n(d.winners) })}
                  </p>
                  <p className="mt-1 text-sm">{t("myEntries", { mine: n(d.myEntries), max: n(d.maxEntries), total: n(d.totalEntries) })}</p>

                  {d.iWon ? (
                    <p className="mt-4 flex items-center gap-2 rounded-xl bg-accent/20 p-3 text-sm font-bold">
                      <Trophy className="size-5 shrink-0 text-yellow-700 dark:text-accent" aria-hidden />
                      {t("youWon")}
                    </p>
                  ) : (
                    !over && (
                      <Button className="mt-4 w-full" disabled={!can || busy !== null} loading={busy === `draw:${d.id}`} onClick={() => enter(d.id)}>
                        {full ? t("maxReached") : can ? t("enter", { cost: n(d.costPerEntry) }) : t("missing", { points: n(Math.max(0, d.costPerEntry - state.balance)) })}
                      </Button>
                    )
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
