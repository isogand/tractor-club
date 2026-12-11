import { TeamLogo } from "@/src/components/match/team-logo";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import type { Team } from "@/src/types";
import { VideoMatch } from "@/src/types/video";

function Side({ team, score }: { team: Team; score: number }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <TeamLogo src={team.logo} name={team.name} size={56} decorative />
      <span className="grid size-11 place-items-center rounded-lg bg-black/70 text-3xl font-black leading-none tabular-nums">
        {score}
      </span>
    </div>
  );
}

/**
 * Thumbnail of a match summary: photo cut diagonally on one side, the two clubs with their goals,
 * and a red "summary" label. It is artwork, so it keeps the same left/right layout in every language.
 * Fill a `relative aspect-video` box with it.
 */
export function MatchThumb({
  image,
  match,
  label,
  date,
}: {
  image: string;
  match: VideoMatch;
  label: string;
  date: string;
}) {
  const slant = "[clip-path:polygon(34%_0,100%_0,100%_100%,0_100%)]";

  return (
    <div
      dir="ltr"
      className="absolute inset-0 overflow-hidden bg-[#0b0e1c] text-white"
    >
      <div className={`absolute inset-y-0 right-0 w-[62%] bg-brand ${slant}`} />
      <div className={`absolute inset-y-0 right-0 w-[56%] ${slant}`}>
        <ImageWithFallback
          src={image}
          alt=""
          fill
          sizes="(min-width: 1200px) 240px, 40vw"
          className="object-cover grayscale sepia"
        />
      </div>

      {/* away on the left, home next to it: the home team is the first one when read in Persian */}
      <div className="absolute left-[6%] top-[12%] flex items-start gap-2">
        <Side team={match.away} score={match.awayScore} />
        <span className="mt-4 text-sm font-black italic">VS</span>
        <Side team={match.home} score={match.homeScore} />
      </div>

      <div className="absolute bottom-[10%] left-0 bg-brand py-1.5 pe-10 ps-6 [clip-path:polygon(0_0,100%_0,88%_100%,0_100%)]">
        <p className="text-xl font-black leading-tight">{label}</p>
        <p className="text-[11px] opacity-90">{date}</p>
      </div>
    </div>
  );
}
