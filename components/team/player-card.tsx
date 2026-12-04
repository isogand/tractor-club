"use client";

import { useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Player } from "@/types";
import { mockPhoto } from "@/mocks/assets";

export function PlayerCard({
  player,
  className,
}: {
  player: Player;
  className?: string;
}) {
  const t = useTranslations("positions");
  const locale = useLocale();

  const [mobileDetailsOpen, setMobileDetailsOpen] = useState(false);

  const flagSrc = mockPhoto;

  return (
    <article
      tabIndex={0}
      aria-label={`${player.firstName} ${player.lastName}`}
      className={cn(
        "player-card relative z-[2] mt-[72px] h-[360px] w-[270px] shrink-0 cursor-pointer",
        "rounded-lg border-2 border-neutral-800 bg-[#151111]/80",
        "overflow-visible",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600",
        mobileDetailsOpen && "mobile-open",
        className,
      )}
    >
      {/* Normal image wrapper */}
      <div
        className={cn(
          "player-normal-image pointer-events-none absolute -top-[72px] left-0 z-[2]",
          "h-[376px] w-[266px] overflow-hidden rounded-lg",
          "transition-opacity duration-300",
        )}
      >
        <Image
          src={player.photo}
          alt=""
          fill
          sizes="270px"
          priority={false}
          className="-translate-x-1.25 scale-[1.45] object-contain"
        />
      </div>

      {/* Hover image wrapper */}
      {player.hoverPhoto && (
        <div
          className={cn(
            "player-hover-image pointer-events-none absolute -top-[72px] left-0 z-[2]",
            "h-[376px] w-[266px] overflow-hidden rounded-lg",
            "transition-opacity duration-300",
          )}
        >
          <Image
            src={player.hoverPhoto}
            alt=""
            fill
            sizes="270px"
            priority={false}
            className="-translate-x-1.25 scale-[1.45] object-contain"
          />
        </div>
      )}

      {/* Bottom gradient and blur */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 z-[3] rounded-lg",
          "bg-black/40 backdrop-blur-lg",
          "mask-[linear-gradient(to_bottom,transparent_0%,transparent_65%,black_75%,black_100%)]",
          "[-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,transparent_65%,black_75%,black_100%)]",
        )}
      />

      {/* Player information */}
      <div className="pointer-events-none absolute top-36 z-[4] flex w-full flex-col items-center text-white">
        {/* Shirt number - always visible */}
        <div className="glass-text mb-2 w-fit font-sans text-[90px] leading-none font-bold">
          {formatNumber(player.number, locale)}
        </div>

        {/* Shared information area */}
        <div className="player-info-area relative flex w-full items-center justify-center">
          {/* Normal information */}
          <div className="player-normal-info absolute inset-x-0 flex flex-col items-center gap-2">
            <div
              dir="rtl"
              className="player-name z-[2] flex translate-y-[10px] gap-2 whitespace-nowrap"
            >
              <span className="text-[24px] font-extrabold text-white">
                {player.firstName}
              </span>

              <span className="pt-0.5 text-[20px] font-medium text-neutral-200">
                {player.lastName}
              </span>
            </div>

            <span className="player-position text-accent text-[20px] font-(--dynamic-font-family)">
              {t(`single.${player.position}`)}
            </span>
          </div>

          {/* Hover information */}
          <div className="w-full px-5">
            <div className="player-extra-info absolute inset-x-0 flex w-full justify-center gap-8 px-5">
              <Image
                src={flagSrc}
                alt=""
                width={32}
                height={32}
                className="h-8 w-8 rounded-sm object-cover"
              />

              <div className="flex items-center gap-1 text-white">
                {/* <h6 className="font-bold">{formatNumber(player.age, locale)}</h6> */}
                <h6 className="text-neutral-300 font-bold">
                  {t("age", { count: player.age })}
                </h6>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile interaction */}
      <button
        type="button"
        aria-label={`${player.firstName} ${player.lastName} - ${
          mobileDetailsOpen ? "نمایش اطلاعات اصلی" : "نمایش سن و ملیت"
        }`}
        aria-pressed={mobileDetailsOpen}
        onClick={() => setMobileDetailsOpen((value) => !value)}
        className="absolute inset-0 z-6 cursor-pointer rounded-lg md:hidden"
      />

      <style jsx>{`
        .player-normal-image {
          opacity: 1;
        }

        .player-hover-image {
          opacity: 0;
        }

        .player-normal-info {
          opacity: 1;
          transform: translateY(10px);
          transition:
            opacity 300ms ease,
            transform 300ms ease;
        }

        .player-extra-info {
          opacity: 0;
          transform: translateY(10px);
          transition:
            opacity 300ms ease,
            transform 300ms ease;
        }

        @media (hover: hover) and (pointer: fine) {
          .player-card:hover .player-normal-image,
          .player-card:focus-visible .player-normal-image {
            opacity: 0;
          }

          .player-card:hover .player-hover-image,
          .player-card:focus-visible .player-hover-image {
            opacity: 1;
          }

          .player-card:hover .player-normal-info,
          .player-card:focus-visible .player-normal-info {
            opacity: 0;
            transform: translateY(5px);
          }

          .player-card:hover .player-extra-info,
          .player-card:focus-visible .player-extra-info {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (hover: none) {
          .player-card.mobile-open .player-normal-image {
            opacity: 0;
          }

          .player-card.mobile-open .player-hover-image {
            opacity: 1;
          }

          .player-card.mobile-open .player-normal-info {
            opacity: 0;
            transform: translateY(5px);
          }

          .player-card.mobile-open .player-extra-info {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .player-normal-image,
          .player-hover-image,
          .player-normal-info,
          .player-extra-info {
            transition: none;
          }
        }
      `}</style>
    </article>
  );
}
