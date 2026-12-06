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

import { BottomNav } from "@/src/components/layout/bottom-nav";
import { FloatingMatchWidget } from "@/src/components/layout/floating-match-widget";
import { Footer } from "@/src/components/layout/footer";
import { SiteHeader } from "@/src/components/layout/site-header";
import { Providers } from "@/src/components/providers";
import { routing } from "@/src/i18n/routing";
import { SponsorsBar } from "@/src/components/layout/sponsors-bar";
import "../../styles/globals.css";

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

  const nextMatch = null;

  return (
    <html
      lang={locale}
      dir={locale === "fa" ? "rtl" : "ltr"}
      data-theme="dark"
      className={`${inter.variable} ${vazirmatn.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col bg-background text-foreground">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:inset-s-4 focus:top-4 focus:z-toast focus:rounded-md focus:bg-brand focus:px-4 focus:py-2 focus:text-brand-foreground"
            >
              {t("skipToContent")}
            </a>

            <Suspense fallback={null}>
              <SiteHeader />
            </Suspense>

            <div className="flex flex-1 flex-col pb-[calc(4.25rem+env(safe-area-inset-bottom))] desktop:pb-0">
              <main id="main" className="flex-1">
                {children}
              </main>

              <SponsorsBar />
              <Footer />
            </div>

            <BottomNav />
            <FloatingMatchWidget match={nextMatch} />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
