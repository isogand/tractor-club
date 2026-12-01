import { useLocale, useTranslations } from "next-intl";
import { ImageWithFallback } from "@/components/shared/image-with-fallback";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Player } from "@/types";

/**
 * The cut-out photo rises above the card, a big outlined shirt number sits behind the name.
 * Put it inside a `data-theme="dark"` section (the club shows players on black).
 * The `mt-14` margin is the space the photo overflows into: keep it when placing the card in a carousel.
 */
export function PlayerCard({ player, className }: { player: Player; className?: string }) {
  const t = useTranslations("positions");
  const locale = useLocale();

  return (
    <article
      className={cn(
        "relative mt-14 h-[22rem] w-[17rem] shrink-0 rounded-2xl border border-border bg-card text-card-foreground",
        className,
      )}
    >
      <div className="absolute inset-x-3 -top-14 bottom-24">
        <ImageWithFallback
          src={player.photo}
          alt=""
          fill
          sizes="272px"
          className="object-contain object-bottom"
        />
      </div>

      <span
        aria-hidden
        className="absolute inset-x-0 bottom-20 z-10 text-center text-8xl font-black leading-none text-transparent [-webkit-text-stroke:2px_rgb(var(--foreground)/0.9)]"
      >
        {formatNumber(player.number, locale)}
      </span>

      {/* fade so the number and the name never fight */}
      <div className="absolute inset-x-0 bottom-0 z-20 h-40 rounded-b-2xl bg-gradient-to-t from-card via-card/90 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 z-30 px-4 pb-5 text-center">
        <h3 className="text-lg">
          <span className="font-bold">{player.firstName}</span>{" "}
          <span className="font-normal opacity-80">{player.lastName}</span>
        </h3>
        <p className="font-semibold text-accent">{t(`single.${player.position}`)}</p>
        <p className="mt-2 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <ImageWithFallback
            src={`/flags/${player.countryCode}.svg`}
            alt=""
            width={24}
            height={16}
            className="h-4 w-6 rounded-[2px] object-cover"
          />
          {t("age", { count: player.age })}
        </p>
      </div>
    </article>
  );
}
