import type { ReactNode } from "react";
import { Suspense } from "react";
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
import { AuthProvider, type AuthUser } from "@/src/components/auth/auth-provider";
import { Providers } from "@/src/components/providers";
import { countUnread } from "@/src/lib/account/notifications";
import { runSweeps } from "@/src/lib/account/sweeps";
import { getSession } from "@/src/lib/session";
import { routing } from "@/src/i18n/routing";
import { fontVariables } from "@/src/lib/fonts";
import { SponsorsBar } from "@/src/components/layout/sponsors-bar";
import "../../styles/globals.css";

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

  // read on the server so the header is right on the very first paint (no spinner, no flash)
  const session = await getSession();
  if (session) runSweeps(); // sends the "2 hours to go", "full time" and price messages that are due
  const initialUser: AuthUser | null = session
    ? {
        id: session.user.id,
        firstName: session.user.firstName ?? null,
        lastName: session.user.lastName ?? null,
        profileCompletedAt: session.user.profileCompletedAt ?? null,
        email: session.user.email.endsWith("@phone.tractor-club.local") ? null : session.user.email,
        unread: countUnread(session.user.id),
      }
    : null;

  return (
    <html
      lang={locale}
      dir={locale === "fa" ? "rtl" : "ltr"}
      data-theme="dark"
      className={fontVariables}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col bg-background text-foreground">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers>
            <AuthProvider initialUser={initialUser}>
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
            </AuthProvider>
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
