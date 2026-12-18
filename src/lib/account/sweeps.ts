import "server-only";
import { listUpcomingForSweep, listRecentFinishedForSweep, listLiveForSweep } from "@/src/lib/content/matches";
import { fanDb as db } from "@/src/lib/fan/schema";
import { settlePredictions } from "@/src/lib/fan/predictions";
import { notify, notifyAll } from "./notifications";
import { siteConfig } from "@/config/site";
import type { Match } from "@/src/types";

/**
 * The "something happened" part of the notification system. Nothing here is triggered by a person
 * clicking: it looks at the matches and the shop, and sends each message exactly once
 * (the `notification_events` table remembers what was already sent).
 *
 * It runs from three places: every request that reads the inbox (throttled to once a minute per
 * process), and /api/cron/sweeps for a real scheduler. Same code, same result.
 */

const once = (key: string) =>
  db.prepare(`INSERT OR IGNORE INTO notification_events (key, createdAt) VALUES (?, ?)`).run(key, new Date().toISOString()).changes === 1;

const hhmm = (iso: string, lang: "fa" | "en") =>
  new Intl.DateTimeFormat(lang === "fa" ? "fa-IR" : "en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: siteConfig.timeZone }).format(new Date(iso));

const title = (m: Match, club: { fa: string; en: string }) => ({
  fa: m.isHome ? `${club.fa} - ${m.opponent.name}` : `${m.opponent.name} - ${club.fa}`,
  en: m.isHome ? `${club.en} vs ${m.opponent.name}` : `${m.opponent.name} vs ${club.en}`,
});
const CLUB = { fa: "تراکتور", en: "Tractor" };

function matchMessages() {
  const now = Date.now();

  // 1. two hours to go
  for (const m of listUpcomingForSweep(2 * 3_600_000)) {
    if (new Date(m.kickoff).getTime() <= now || !once(`reminder:${m.id}`)) continue;
    const t = title(m, CLUB);
    notifyAll("live", {
      type: "match",
      title: { fa: `۲ ساعت تا بازی: ${t.fa}`, en: `2 hours to go: ${t.en}` },
      body: { fa: `شروع بازی ساعت ${hhmm(m.kickoff, "fa")} در ${m.venue}`, en: `Kick-off ${hhmm(m.kickoff, "en")} at ${m.venue}` },
      href: "/match-center/upcoming",
      action: { fa: "پیش‌بینی کن", en: "Predict" },
    });
  }

  // 2. the stream started
  for (const m of listLiveForSweep()) {
    if (!once(`live:${m.id}`)) continue;
    const t = title(m, CLUB);
    notifyAll("live", {
      type: "live",
      title: { fa: `پخش زنده شروع شد: ${t.fa}`, en: `Live now: ${t.en}` },
      href: "/tv",
      action: { fa: "تماشا", en: "Watch" },
    });
  }

  // 3. full time (only for matches that ended in the last 12 hours and have a score)
  for (const m of listRecentFinishedForSweep(12 * 3_600_000)) {
    if (!m.score || !once(`final:${m.id}`)) continue;
    const t = title(m, CLUB);
    notifyAll("live", {
      type: "match",
      title: { fa: `پایان بازی: ${t.fa}`, en: `Full time: ${t.en}` },
      body: { fa: `نتیجه: تراکتور ${faNum(m.score.club)} - ${faNum(m.score.opponent)} ${m.opponent.name}`, en: `Final score: Tractor ${m.score.club}-${m.score.opponent} ${m.opponent.name}` },
      href: "/match-center/results",
      action: { fa: "نتایج", en: "Results" },
    });
  }
}

/** For the live-data feed (when there is one): call it for every goal, a repeat of the same goal is ignored. */
export function notifyGoal(m: Match, goal: { minute: number; scorer: string; forClub: boolean; score: { club: number; opponent: number } }) {
  if (!once(`goal:${m.id}:${goal.minute}:${goal.scorer}`)) return;
  const t = title(m, CLUB);
  notifyAll("live", {
    type: "match",
    title: goal.forClub
      ? { fa: `گل برای تراکتور! ${goal.scorer} (${goal.minute}')`, en: `Goal for Tractor! ${goal.scorer} (${goal.minute}')` }
      : { fa: `گل خوردیم (${goal.minute}')`, en: `Goal against us (${goal.minute}')` },
    body: { fa: `${t.fa} · ${faNum(goal.score.club)} - ${faNum(goal.score.opponent)}`, en: `${t.en} · ${goal.score.club}-${goal.score.opponent}` },
    href: "/match-center",
  });
}

const faNum = (n: number) => new Intl.NumberFormat("fa-IR").format(n);
const toman = (n: number, lang: "fa" | "en") => new Intl.NumberFormat(lang === "fa" ? "fa-IR" : "en-GB").format(n);

/** Fans who liked a product hear about a lower price or a size that is available again. */
function shopMessages() {
  const products = db
    .prepare(`SELECT id, slug, nameFa, nameEn, price FROM shop_products WHERE active = 1`)
    .all() as { id: number; slug: string; nameFa: string; nameEn: string; price: number }[];
  const stockRows = db.prepare(`SELECT productId, size FROM shop_variants WHERE stock > 0`).all() as { productId: number; size: string }[];
  const inStock = new Map<number, string[]>();
  for (const r of stockRows) inStock.set(r.productId, [...(inStock.get(r.productId) ?? []), r.size]);

  const watch = new Map(
    (db.prepare(`SELECT productId, price, sizesInStock FROM shop_watch`).all() as { productId: number; price: number; sizesInStock: string }[]).map((w) => [w.productId, w]),
  );
  const likers = db.prepare(`SELECT userId FROM shop_likes WHERE productId = ?`);
  const save = db.prepare(
    `INSERT INTO shop_watch (productId, price, sizesInStock, checkedAt) VALUES (?, ?, ?, ?)
     ON CONFLICT (productId) DO UPDATE SET price = excluded.price, sizesInStock = excluded.sizesInStock, checkedAt = excluded.checkedAt`,
  );

  db.transaction(() => {
    for (const p of products) {
      const sizes = (inStock.get(p.id) ?? []).sort();
      const before = watch.get(p.id);
      if (before) {
        const href = `/shop/${p.slug}`;
        const users = (likers.all(p.id) as { userId: string }[]).map((u) => u.userId);

        if (p.price < before.price) {
          for (const userId of users)
            notify(userId, {
              type: "promo",
              title: { fa: `قیمتش کم شد: ${p.nameFa}`, en: `Price drop: ${p.nameEn}` },
              body: {
                fa: `از ${toman(before.price, "fa")} به ${toman(p.price, "fa")} تومان`,
                en: `From ${toman(before.price, "en")} to ${toman(p.price, "en")} Toman`,
              },
              href,
              action: { fa: "مشاهده محصول", en: "View product" },
            });
        }

        const had = new Set(JSON.parse(before.sizesInStock) as string[]);
        const back = sizes.filter((s) => !had.has(s) && s !== "one");
        const oneBack = sizes.includes("one") && !had.has("one");
        if (back.length > 0 || oneBack) {
          const list = back.join("، ");
          for (const userId of users)
            notify(userId, {
              type: "promo",
              title: oneBack
                ? { fa: `دوباره موجود شد: ${p.nameFa}`, en: `Back in stock: ${p.nameEn}` }
                : { fa: `سایز ${list} دوباره موجود شد: ${p.nameFa}`, en: `Size ${back.join(", ")} is back: ${p.nameEn}` },
              href,
              action: { fa: "خرید", en: "Buy" },
            });
        }
      }
      // first time we see a product only records it: nobody is told about "changes" that never happened
      if (!before || before.price !== p.price || before.sizesInStock !== JSON.stringify(sizes)) save.run(p.id, p.price, JSON.stringify(sizes), new Date().toISOString());
    }
  })();
}

declare global {
  var __lastSweep: number | undefined;
}

export function runSweeps(force = false) {
  const now = Date.now();
  if (!force && now - (globalThis.__lastSweep ?? 0) < 60_000) return;
  globalThis.__lastSweep = now;
  try { matchMessages(); } catch (e) { console.error("[sweeps] matches", e); }
  try { shopMessages(); } catch (e) { console.error("[sweeps] shop", e); }
  try { settlePredictions(true); } catch (e) { console.error("[sweeps] predictions", e); }
}
