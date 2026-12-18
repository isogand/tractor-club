import { Ball, PitchBackdrop } from "@/src/components/shared/not-found-view";
import { fontVariables } from "@/src/lib/fonts";
import "../styles/globals.css";

/**
 * 404 for addresses that have no language at all and are not caught by the proxy
 * (e.g. when the matcher skips them). It has its own <html> because the root layout is a pass-through.
 */
export default function GlobalNotFound() {
  return (
    <html lang="fa" dir="rtl" data-theme="dark" className={fontVariables}>
      <body className="flex min-h-screen items-center justify-center bg-background px-5 text-foreground">
        <PitchBackdrop />
        <main className="mx-auto w-full max-w-xl text-center">
          <p dir="ltr" className="mx-auto flex items-center justify-center gap-1 text-[clamp(6rem,24vw,12rem)] font-black leading-none text-brand-text">
            <span>4</span>
            <Ball className="size-[0.82em] animate-[spin_14s_linear_infinite] text-foreground" />
            <span>4</span>
          </p>
          <h1 className="mt-6 text-3xl font-black">صفحه پیدا نشد</h1>
          <p className="mt-3 text-sm leading-8 text-muted-foreground">
            آدرسی که وارد کردید وجود ندارد. Page not found.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <a href="/fa" className="inline-flex h-12 items-center rounded-full bg-brand px-7 text-sm font-bold text-brand-foreground">
              صفحه اصلی
            </a>
            <a href="/en" className="inline-flex h-12 items-center rounded-full border border-border px-7 text-sm font-bold">
              English
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
