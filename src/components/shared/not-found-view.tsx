import { Home, Newspaper, ShoppingBag, Trophy } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SearchForm } from "@/src/components/shared/search-form";
import { Link } from "@/src/i18n/navigation";

/** The ball that replaces the zero in 404 */
export function Ball({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <circle cx="50" cy="50" r="46" fill="currentColor" />
      <g fill="rgb(var(--background))">
        <path d="M50 30l15 11-6 18H41l-6-18z" />
        <path d="M50 4l8 10H42zM94 40l-3 12-11-4 2-12zM6 40l10-4 2 12-11 4zM24 88l4-12 12 2 2 12zM76 88l-18 2 2-12 12-2z" opacity=".55" />
      </g>
    </svg>
  );
}

/** Backdrop: pitch lines + soft glows. Pure CSS, no images. */
export function PitchBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-40 start-1/2 size-[34rem] -translate-x-1/2 rounded-full bg-brand/20 blur-[130px]" />
      <div className="absolute -bottom-48 end-0 size-[26rem] rounded-full bg-accent/10 blur-[120px]" />
      <svg className="absolute inset-0 size-full text-foreground opacity-[0.05]" preserveAspectRatio="xMidYMid slice" viewBox="0 0 800 500" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="40" y="40" width="720" height="420" rx="6" />
        <path d="M400 40v420" />
        <circle cx="400" cy="250" r="70" />
        <rect x="40" y="150" width="110" height="200" />
        <rect x="650" y="150" width="110" height="200" />
      </svg>
    </div>
  );
}

/** 404 inside a language (header and footer stay). Server component. */
export async function NotFoundView() {
  const t = await getTranslations("errors");

  const links = [
    { href: "/", label: t("home"), icon: Home },
    { href: "/news", label: t("news"), icon: Newspaper },
    { href: "/match-center", label: t("matches"), icon: Trophy },
    { href: "/shop", label: t("shop"), icon: ShoppingBag },
  ] as const;

  return (
    <section className="relative isolate flex min-h-[78svh] items-center justify-center px-5 py-20">
      <PitchBackdrop />
      <div className="mx-auto w-full max-w-2xl text-center">
        <p
          dir="ltr"
          className="mx-auto flex items-center justify-center gap-1 text-[clamp(6rem,24vw,13rem)] font-black leading-none tracking-tight text-brand-text"
        >
          <span>4</span>
          <Ball className="size-[0.82em] animate-[spin_14s_linear_infinite] text-foreground" />
          <span>4</span>
        </p>

        <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 text-xs font-bold text-accent">
          <span className="size-2 animate-pulse rounded-full bg-accent" />
          {t("notFoundBadge")}
        </span>
        <h1 className="mt-5 text-3xl font-black leading-snug tablet:text-4xl">{t("notFoundTitle")}</h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-8 text-muted-foreground tablet:text-base">{t("notFoundText")}</p>

        <SearchForm className="mt-8" placeholder={t("searchPlaceholder")} label={t("search")} />

        <p className="mt-10 text-xs font-bold text-muted-foreground">{t("popular")}</p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-bold transition-all hover:-translate-y-0.5 hover:border-brand/50 hover:text-brand-text"
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
