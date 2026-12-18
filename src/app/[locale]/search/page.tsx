import type { Metadata } from "next";
import Image from "next/image";
import { SearchX } from "lucide-react";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SearchForm } from "@/src/components/shared/search-form";
import { Link } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";
import { searchAll } from "@/src/lib/content/search";
import { recordSearch } from "@/src/lib/content/search-suggest";
import { formatDate, formatNumber } from "@/src/lib/format";
import { formatToman } from "@/src/lib/shop/constants";
import type { Locale } from "@/src/types";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "search" });
  return { title: t("title"), robots: { index: false } };
}

function Group({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  if (count === 0) return null;
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-xl font-black">{title} <span className="text-sm font-medium text-muted-foreground">({count})</span></h2>
      {children}
    </section>
  );
}

const card = "flex items-center gap-3 rounded-2xl border border-border bg-card p-3 transition-colors hover:border-brand/50";

export default async function SearchPage({ params, searchParams }: Props) {
  const { locale: raw } = await params;
  if (!hasLocale(routing.locales, raw)) notFound();
  setRequestLocale(raw);
  const locale = raw as Locale;
  const query = await searchParams;
  const q = (Array.isArray(query.q) ? query.q[0] : query.q) ?? "";

  const t = await getTranslations("search");
  const r = searchAll(q, locale, 8);
  if (r.total > 0) recordSearch(q);

  return (
    <div className="page-container py-10 tablet:pb-24">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-5 text-3xl font-black">{t("title")}</h1>
        <SearchForm key={q} initial={q} autoFocus={!q} placeholder={t("placeholder")} label={t("button")} />

        {q.trim().length < 2 ? (
          <p className="mt-10 text-center text-muted-foreground">{t("hint")}</p>
        ) : r.total === 0 ? (
          <div className="mt-16 grid place-items-center gap-3 text-center">
            <SearchX className="size-12 text-muted-foreground" aria-hidden />
            <p className="font-bold">{t("noResults", { q: r.q })}</p>
            <p className="text-sm text-muted-foreground">{t("noResultsHint")}</p>
          </div>
        ) : (
          <>
            <p className="mt-6 text-sm text-muted-foreground">{t("found", { count: formatNumber(r.total, locale), q: r.q })}</p>

            <Group title={t("groups.news")} count={r.news.length}>
              <ul className="grid gap-3 tablet:grid-cols-2">
                {r.news.map((n) => (
                  <li key={n.id}>
                    <Link href={`/news/${n.slug}`} className={card}>
                      <Image src={n.image} alt="" width={96} height={64} className="h-16 w-24 shrink-0 rounded-lg object-cover" />
                      <span className="min-w-0"><span className="line-clamp-2 text-sm font-bold">{n.title}</span><span className="text-xs text-muted-foreground">{formatDate(n.publishedAt, locale)}</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Group>

            <Group title={t("groups.videos")} count={r.videos.length}>
              <ul className="grid gap-3 tablet:grid-cols-2">
                {r.videos.map((v) => (
                  <li key={v.id}>
                    <Link href={`/video/posts/${v.slug}`} className={card}>
                      <Image src={v.thumbnail} alt="" width={96} height={64} className="h-16 w-24 shrink-0 rounded-lg object-cover" />
                      <span className="line-clamp-2 text-sm font-bold">{v.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Group>

            <Group title={t("groups.galleries")} count={r.galleries.length}>
              <ul className="grid gap-3 tablet:grid-cols-2">
                {r.galleries.map((g) => (
                  <li key={g.id}>
                    <Link href={`/gallery/${g.slug}`} className={card}>
                      <Image src={g.cover} alt="" width={96} height={64} className="h-16 w-24 shrink-0 rounded-lg object-cover" />
                      <span className="line-clamp-2 text-sm font-bold">{g.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Group>

            <Group title={t("groups.players")} count={r.players.length}>
              <ul className="grid gap-3 tablet:grid-cols-2 desktop:grid-cols-3">
                {r.players.map((p) => (
                  <li key={p.id}>
                    <Link href="/team-players/senior-team" className={card}>
                      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand text-lg font-black text-brand-foreground">{formatNumber(p.number, locale)}</span>
                      <span className="text-sm font-bold">{p.firstName} {p.lastName}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Group>

            <Group title={t("groups.products")} count={r.products.length}>
              <ul className="grid gap-3 tablet:grid-cols-2">
                {r.products.map((p) => (
                  <li key={p.id}>
                    <Link href={`/shop/${p.slug}`} className={card}>
                      {p.image && <Image src={p.image} alt="" width={64} height={64} className="size-16 shrink-0 rounded-lg object-cover" />}
                      <span className="min-w-0"><span className="line-clamp-2 text-sm font-bold">{p.name}</span><span className="text-xs text-brand-text">{formatToman(p.price, locale)} {t("toman")}</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Group>
          </>
        )}
      </div>
    </div>
  );
}
