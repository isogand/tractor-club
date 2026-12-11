import Link from "next/link";
import { ArrowLeft, Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <main
      dir="rtl"
      className="relative isolate flex min-h-[80svh] items-center justify-center overflow-hidden bg-background px-5 py-20"
    >
      {/* Background decoration */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -right-40 top-0 size-[28rem] rounded-full bg-primary/15 blur-[120px]" />
        <div className="absolute -bottom-40 -left-40 size-[28rem] rounded-full bg-accent/10 blur-[120px]" />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-3xl text-center">
        {/* 404 */}
        <div className="relative mx-auto mb-8 w-fit">
          <span
            aria-hidden
            className="absolute inset-0 scale-125 rounded-full bg-primary/20 blur-3xl"
          />

          <p className="relative bg-gradient-to-b from-foreground via-foreground to-primary bg-clip-text text-[clamp(8rem,25vw,15rem)] font-black leading-[0.85] tracking-[-0.09em] text-transparent">
            404
          </p>

          <span className="absolute -left-5 top-3 size-3 rounded-full bg-accent shadow-[0_0_24px_var(--color-accent)]" />
          <span className="absolute -right-4 bottom-4 size-2 rounded-full bg-primary" />
        </div>

        {/* Content */}
        <div className="mx-auto max-w-xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-4 py-2 text-xs font-bold text-accent">
            <span className="size-2 animate-pulse rounded-full bg-accent" />
            خطای ۴۰۴ • صفحه پیدا نشد
          </div>

          <h1 className="text-3xl font-black leading-relaxed text-foreground tablet:text-5xl">
            انگار از مسیر خارج شدیم!
          </h1>

          <p className="mt-5 text-sm leading-8 text-muted-foreground tablet:text-base">
            صفحه‌ای که دنبالش هستید در دسترس نیست. شاید آدرس آن تغییر کرده باشد
            یا صفحه دیگر وجود نداشته باشد.
          </p>

          {/* Actions */}
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="group inline-flex h-13 items-center gap-3 rounded-full bg-primary px-7 text-sm font-bold text-primary-foreground transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/20"
            >
              <Home className="size-4" />
              بازگشت به صفحه اصلی
              <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
            </Link>

            <Link
              href="/news"
              className="inline-flex h-13 items-center gap-3 rounded-full border border-border bg-card/50 px-7 text-sm font-bold text-foreground transition-colors hover:border-primary/40 hover:bg-muted"
            >
              <Search className="size-4" />
              مشاهده اخبار
            </Link>
          </div>

          <p className="mt-14 text-xs font-medium tracking-wide text-muted-foreground/60">
            TRACTOR CLUB • OFFICIAL WEBSITE
          </p>
        </div>
      </div>
    </main>
  );
}
