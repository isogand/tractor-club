import Image from "next/image";
import { useTranslations } from "next-intl";
import { tractor_main_logo } from "@/src/lib/images";
import type { FanLevelKey } from "@/src/lib/fan/levels";

export function FanCard({
  name,
  fanNumber,
  issuedAt,
  qr,
  level,
}: {
  name: string;
  fanNumber: string;
  issuedAt: string;
  qr?: string;
  level?: FanLevelKey;
}) {
  const t = useTranslations("profile.card");
  const tf = useTranslations("fan");

  return (
    <div className="relative isolate aspect-[1.62/1] h-auto w-full min-w-0 overflow-hidden rounded-xl bg-linear-to-br from-[#d40000] via-[#b50000] to-[#6d0000] text-white shadow-xl sm:rounded-2xl">
      {/* Background pattern */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <svg
          className="absolute inset-0 size-full"
          viewBox="0 0 600 380"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <defs>
            <pattern
              id="fan-card-pattern"
              width="42"
              height="42"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(40)"
            >
              <path
                d="M 0 0 V 42"
                stroke="#FFD43B"
                strokeWidth="1"
                strokeOpacity="0.32"
              />

              <circle cx="0" cy="0" r="1.7" fill="#FFD43B" fillOpacity="0.8" />
            </pattern>

            <linearGradient id="fan-card-fade" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFD43B" stopOpacity="0.35" />
              <stop offset="55%" stopColor="#FFD43B" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#FFD43B" stopOpacity="0.28" />
            </linearGradient>
          </defs>

          <rect width="600" height="380" fill="url(#fan-card-pattern)" />

          <path
            d="M 0 300 L 600 0"
            stroke="url(#fan-card-fade)"
            strokeWidth="1"
          />
        </svg>
      </div>

      {/* Bottom dark shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-1/2 bg-linear-to-t from-black/25 via-black/10 to-transparent"
      />

      {/* Yellow geometric ornament */}
      <svg
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
        width="36"
        height="75"
        fill="none"
        viewBox="0 0 24 50"
        className="pointer-events-none absolute right-0 top-3 z-20 h-12 w-6 shrink-0 rotate-180 sm:top-5 sm:h-[60px] sm:w-[29px] md:h-[75px] md:w-9"
      >
        <path
          fill="#FFD43B"
          d="M0 0H4.8V9.756H14.4V19.512H24V29.268H14.4V39.024H4.8V50H0V29.268H9.6V19.512H0V0Z"
        />
      </svg>

      {/* Card content */}
      <div className="absolute inset-0 z-20 flex h-full min-h-0 flex-col justify-between p-3 sm:p-4 md:p-4 lg:px-12 lg:py-6">
        {/* Header */}
        <div className="flex min-w-0 items-start justify-between gap-2 sm:gap-3 lg:gap-4">
          {/* Title */}
          <div className="min-w-0 flex-1">
            <p className="text-xs text-white/90 sm:text-sm lg:text-base">
              {t("title")}
            </p>

            <p className="mt-0.5 text-base font-black leading-tight sm:text-xl md:text-2xl lg:text-3xl">
              {t("club")}
            </p>
          </div>

          {/* Tractor logo */}
          <div className="relative flex size-12 shrink-0 items-center justify-center sm:size-14 md:size-16 lg:size-26">
            <div
              aria-hidden
              className="absolute inset-1 rounded-full bg-black/40 blur-lg"
            />

            <Image
              src={tractor_main_logo}
              alt="Tractor Club"
              width={224}
              height={224}
              quality={100}
              priority
              className="relative z-10 size-full rounded-full object-contain drop-shadow-[0_5px_8px_rgba(0,0,0,0.75)]"
            />
          </div>
        </div>

        {/* Fan information */}
        <div className="min-w-0">
          <p
            className="truncate text-base font-black sm:text-xl md:text-2xl lg:text-3xl"
            dir="auto"
          >
            {name}
          </p>

          <div className="mt-2 flex min-w-0 items-end justify-between gap-2 sm:mt-3">
            {/* Fan details */}
            <dl className="grid min-w-0 gap-1 text-[10px] sm:text-xs md:text-xs lg:text-sm">
              <div className="flex min-w-0 flex-wrap items-center gap-x-2">
                <dt className="shrink-0 text-white/70">{t("fanNumber")}</dt>

                <dd dir="ltr" className="font-semibold">
                  {fanNumber}
                </dd>
              </div>

              <div className="flex min-w-0 flex-wrap items-center gap-x-2">
                <dt className="shrink-0 text-white/70">{t("issuedAt")}</dt>

                <dd className="font-semibold tabular-nums">{issuedAt}</dd>
              </div>

              {level && (
                <div className="flex min-w-0 flex-wrap items-center gap-x-2">
                  <dt className="shrink-0 text-white/70">{tf("levelBadge")}</dt>

                  <dd className="font-semibold">{tf(`level.${level}`)}</dd>
                </div>
              )}
            </dl>

            {/* QR code */}
            {qr && (
              <Image
                src={qr}
                alt="Fan card QR code"
                width={112}
                height={112}
                unoptimized
                className="size-12 shrink-0 rounded-md bg-white p-1 sm:size-14 md:size-16 lg:size-20"
              />
            )}
          </div>

          {/* Website */}
          <p className="mt-1 text-center text-[8px] tracking-[0.2em] text-white/80 sm:text-[9px] md:text-[9px] lg:mt-2 lg:text-[10px] lg:tracking-[0.35em]">
            tractor-club.com
          </p>
        </div>
      </div>
    </div>
  );
}
