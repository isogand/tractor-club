import { useTranslations } from "next-intl";
import { siteConfig } from "@/config/site";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { cn } from "@/src/lib/utils";
import type { FormResult, Match } from "@/src/types";
import { MatchScore } from "./match-score";
import { TeamLogo } from "./team-logo";

const styles: Record<FormResult, string> = {
  W: "bg-win",
  D: "bg-draw",
  L: "bg-loss",
};

function Side({ name, logo }: { name: string; logo: string }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-1 text-center">
      <TeamLogo src={logo} name={name} size={56} decorative />
      <span className="max-w-28 truncate text-base font-bold">{name}</span>
    </div>
  );
}

/** Card with the match behind a badge; opens on hover and on keyboard focus. */
function FormTooltip({ match }: { match: Match }) {
  const t = useTranslations("match");
  if (!match.score) return null;

  return (
    <div
      role="tooltip"
      className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-3 hidden w-[min(26rem,calc(100vw-2rem))] -translate-x-1/2 text-card-foreground group-focus-within:block group-hover:block"
    >
      <div className="relative rounded-xl bg-card p-5 shadow-2xl">
        {/* faint competition logo behind the score */}
        <div aria-hidden className="absolute inset-0 overflow-hidden rounded-xl">
          <ImageWithFallback
            src={match.competition.logo}
            alt=""
            fill
            sizes="416px"
            className="scale-75 object-contain p-3 opacity-10"
          />
        </div>

        <div className="relative flex items-center justify-center gap-4">
          <Side name={t("club")} logo={siteConfig.logo} />
          <MatchScore
            score={match.score}
            className="min-w-20 justify-center bg-black px-4 py-2 text-lg text-white"
          />
          <Side name={match.opponent.name} logo={match.opponent.logo} />
        </div>

        <span
          aria-hidden
          className="absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2 rotate-45 bg-card"
        />
      </div>
    </div>
  );
}

/**
 * Last results as W / D / L squares; the most recent one gets a gold ring.
 * Pass `matches` (same order) to show the match card when a badge is hovered or focused.
 */
export function FormBadges({
  form,
  matches,
}: {
  form: FormResult[];
  matches?: Match[];
}) {
  const t = useTranslations("form");

  return (
    <ul aria-label={t("label")} className="flex items-center gap-2">
      {form.map((result, i) => {
        const match = matches?.[i];
        return (
          <li key={i} className="group relative">
            <span
              tabIndex={match?.score ? 0 : undefined}
              className={cn(
                "grid size-8 place-items-center rounded-md text-sm font-bold text-white",
                styles[result],
                i === form.length - 1 && "ring-2 ring-accent",
              )}
            >
              <span aria-hidden>{result}</span>
              <span className="sr-only">{t(`long.${result}`)}</span>
            </span>
            {match && <FormTooltip match={match} />}
          </li>
        );
      })}
    </ul>
  );
}
