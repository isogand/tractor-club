import { redirect } from "@/src/i18n/navigation";

/** /match-center has no content of its own: it opens the upcoming matches */
export default async function MatchCenterIndex({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  redirect({ href: "/match-center/upcoming", locale });
}
