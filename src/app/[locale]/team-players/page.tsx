import { redirect } from "@/src/i18n/navigation";

/** /team-players has no content of its own: it opens the senior team */
export default async function TeamPlayersIndex({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  redirect({ href: "/team-players/senior-team", locale });
}
