import { getTranslations } from "next-intl/server";
import { bad } from "@/src/lib/api/http";
import { buildIcs } from "@/src/lib/calendar";
import { matchById } from "@/src/lib/content/matches";

/** GET /api/matches/m-12/calendar?locale=fa -> match-m-12.ics (opens in Apple/Outlook/Google Calendar) */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const url = new URL(request.url);
  const locale = url.searchParams.get("locale") === "en" ? "en" : "fa";
  const match = matchById(id);
  if (!match) return bad("not_found", 404);

  const t = await getTranslations({ locale, namespace: "match" });
  const ics = buildIcs(match, {
    clubName: t("club"),
    url: `${url.origin}/${locale}/match-center/upcoming`,
    alarmLabel: t("calendar.alarm"),
    host: url.host,
  });

  return new Response(ics, {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": `attachment; filename="match-${encodeURIComponent(match.id)}.ics"`,
      "cache-control": "public, s-maxage=300, stale-while-revalidate=3600",
    },
  });
}
