import type { ReactNode } from "react";
import { Suspense } from "react";
import { Inter, Vazirmatn } from "next/font/google";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";

import { BottomNav } from "@/components/layout/bottom-nav";
import { FloatingMatchWidget } from "@/components/layout/floating-match-widget";
import { Footer } from "@/components/layout/footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Providers } from "@/components/providers";
import { routing } from "@/i18n/routing";
import { SponsorsBar } from "@/components/layout/sponsors-bar";
import "../globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  variable: "--font-vazirmatn",
  display: "swap",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = await getMessages();
  const t = await getTranslations("common");

  // TODO: const nextMatch = await getNextMatch();
  const nextMatch = null;

  return (
    <html
      lang={locale}
      dir={locale === "fa" ? "rtl" : "ltr"}
      className={`${inter.variable} ${vazirmatn.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-toast focus:rounded-md focus:bg-brand focus:px-4 focus:py-2 focus:text-brand-foreground"
            >
              {t("skipToContent")}
            </a>

            {/* Header */}
            <Suspense fallback={null}>
              <SiteHeader />
            </Suspense>

            {/* Main content and Footer */}
            <div className="flex flex-1 flex-col pb-[calc(4.25rem+env(safe-area-inset-bottom))] desktop:pb-0">
              <main id="main" className="flex-1">
                {children}
              </main>

              {/* Sponsors - shared across all pages */}
              <SponsorsBar />

              {/* Footer */}
              <Footer />
            </div>

            {/* Mobile navigation */}
            <BottomNav />

            {/* Floating match widget */}
            <FloatingMatchWidget match={nextMatch} />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
