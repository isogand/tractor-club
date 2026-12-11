import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { siteConfig } from "@/config/site";
import { Countdown } from "@/src/components/match/countdown";
import { TeamLogo } from "@/src/components/match/team-logo";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { Button } from "@/src/components/ui/button";
import { Link } from "@/src/i18n/navigation";
import { mockPhoto } from "@/src/mocks/assets";
import { cn } from "@/src/lib/utils";
import type { Match } from "@/src/types";

function Club({ name, logo }: { name: string; logo: string }) {
  return (
    <div className="flex w-24 flex-col items-center gap-2 tablet:w-32">
      <TeamLogo src={logo} name={name} size={80} decorative className="size-14 tablet:size-20" />
      <span className="text-center text-lg font-black leading-tight tablet:text-2xl">{name}</span>
    </div>
  );
}

/**
 * Big card of the TV page. With a match: both clubs, hidden score squares and "finished / live / soon"
 * with the action. With `guest`: the same card blurred, asking the visitor to log in.
 * It is artwork, so the photo and the text keep the same sides in every language.
 */
export function TvHero({ match, guest = false }: { match?: Match; guest?: boolean }) {
  const t = useTranslations("tv");
  const tm = useTranslations("match");

  const club = { name: tm("club"), logo: siteConfig.logo };
  const [home, away] = match
    ? match.isHome
      ? [club, match.opponent]
      : [match.opponent, club]
    : [club, club];

  const slant = "[clip-path:polygon(0_0,100%_0,62%_100%,0_100%)]";
  const status = match?.status ?? "upcoming";
  const title = status === "live" ? t("live") : status === "finished" ? t("finished") : t("upcoming");

  return (
    <section className="mx-auto w-full max-w-[56.25rem]">
      <div
        dir="ltr"
        className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-[#0a0d1a] text-white tablet:aspect-video"
      >
        <div className={cn("absolute inset-0", guest && "blur-2xl")}>
          <div className={`absolute inset-y-0 left-0 w-[64%] bg-brand ${slant}`} />
          <div className={`absolute inset-y-0 left-0 w-[58%] ${slant}`}>
            <ImageWithFallback
              src={mockPhoto}
              alt=""
              fill
              priority
              sizes="520px"
              className="object-cover object-left grayscale"
            />
          </div>
        </div>

        {guest ? (
          <div className="absolute inset-0 grid place-items-center bg-black/55 px-6 text-center">
            <div>
              <h2 className="text-2xl font-extrabold leading-relaxed tablet:text-3xl">{t("guestTitle")}</h2>
              <Button asChild variant="outline" size="lg" className="mt-5 rounded-lg border-white px-8 text-white">
                <Link href="/login">{t("login")}</Link>
              </Button>
            </div>
          </div>
        ) : (
          match && (
            <div className="absolute inset-y-0 right-0 flex w-[56%] flex-col items-center justify-center gap-3 px-4 text-center">
              {/* away on the left, home on the right: the home team is first when read in Persian */}
              <div className="flex items-start gap-2">
                <Club name={away.name} logo={away.logo} />
                <span className="mt-6 text-lg font-black italic tablet:mt-9">VS</span>
                <Club name={home.name} logo={home.logo} />
              </div>

              {status === "finished" && (
                <div aria-hidden className="flex gap-12">
                  {[0, 1].map((box) => (
                    <span key={box} className="grid size-12 place-items-center rounded-xl bg-black tablet:size-16">
                      <span className="size-1.5 rounded-full bg-accent" />
                    </span>
                  ))}
                </div>
              )}

              <h2 dir="auto" className="text-3xl font-black tablet:text-5xl">
                {title}
              </h2>
              <span aria-hidden className="h-0.5 w-40 bg-brand tablet:w-56" />

              {status === "upcoming" ? (
                <Countdown target={match.kickoff} />
              ) : (
                <Button asChild variant="accent" size="lg" className="rounded-md px-10">
                  <Link href={`/tv/watch/${match.id}`}>
                    <ArrowLeft aria-hidden />
                    {status === "live" ? t("watch") : t("replay")}
                  </Link>
                </Button>
              )}
            </div>
          )
        )}
      </div>
    </section>
  );
}