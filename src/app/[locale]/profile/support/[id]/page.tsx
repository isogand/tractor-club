import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { TicketThread } from "@/src/components/support/ticket-thread";
import { Link, redirect } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";
import { getTicket } from "@/src/lib/account/support";
import { getSession } from "@/src/lib/session";

type Props = { params: Promise<{ locale: string; id: string }> };

export const metadata: Metadata = { robots: { index: false } };

export default async function Page({ params }: Props) {
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const session = await getSession();
  if (!session) return redirect({ href: `/login?next=${encodeURIComponent(`/profile/support/${id}`)}`, locale });
  if (!session.user.profileCompletedAt) return redirect({ href: "/complete-profile", locale });

  const ticket = Number.isInteger(Number(id)) ? getTicket(session.user.id, Number(id)) : null;
  if (!ticket) notFound();
  const t = await getTranslations("account.support");

  return (
    <div className="page-container py-10 tablet:pb-24">
      <div className="mx-auto max-w-3xl">
        <Link href="/profile/support" className="text-sm font-semibold text-brand-text hover:underline">{t("back")}</Link>
        <h1 className="mb-1 mt-3 text-2xl font-black">{ticket.subject}</h1>
        <p className="mb-5 text-xs text-muted-foreground"><span dir="ltr">{ticket.code}</span> · {t(`categories.${ticket.category}`)}</p>
        <TicketThread ticketId={ticket.id} className="h-[min(40rem,calc(100dvh-16rem))] overflow-hidden rounded-2xl border border-border bg-card/60" />
      </div>
    </div>
  );
}
