import Image from "next/image";
import type { ReactNode } from "react";
import { PhotoRing } from "./photo-ring";

interface AcademyHeroProps {
  lineOne: string;
  lineTwo: string;
  subtitle: string;
  photos: string[];
  children?: ReactNode;
  backgroundImage?: string;
}

export function AcademyHero({
  lineOne,
  lineTwo,
  subtitle,
  photos,
  children,
  backgroundImage,
}: AcademyHeroProps) {
  return (
    <section className="relative isolate flex min-h-0 flex-col overflow-hidden bg-[#101114] text-white desktop:min-h-[calc(100svh-var(--desktop-header-h))]">
      {/* Background image */}
      {backgroundImage && (
        <Image
          src={backgroundImage}
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-30 object-cover"
        />
      )}

      {/* Background overlays */}
      <div aria-hidden className="absolute inset-0 -z-20 bg-[#101114]/95" />

      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-b from-black/10 via-transparent to-[#101114]"
      />

      {/* Background football pitch */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[3%] top-1/3 z-0 hidden w-[clamp(240px,27vw,380px)] -translate-y-1/2 opacity-[0.13] desktop:block"
      >
        <svg viewBox="0 0 500 330" fill="none" className="h-auto w-full">
          <g stroke="white" strokeWidth="2">
            <rect x="8" y="8" width="484" height="314" />
            <path d="M250 8V322" />
            <circle cx="250" cy="165" r="58" />
            <circle cx="250" cy="165" r="3" fill="white" stroke="none" />
            <path d="M8 75H85V255H8" />
            <path d="M8 115H38V215H8" />
            <path d="M492 75H415V255H492" />
            <path d="M492 115H462V215H492" />
            <path d="M8 28 Q28 28 28 8" />
            <path d="M472 8 Q472 28 492 28" />
            <path d="M8 302 Q28 302 28 322" />
            <path d="M472 322 Q472 302 492 302" />
          </g>

          <circle cx="250" cy="165" r="4" fill="var(--color-brand)" />
        </svg>
      </div>

      {/* Hero content */}
      <div className="page-container relative z-10 flex flex-col py-24 tablet:py-24 desktop:my-auto desktop:py-6">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-4 pb-2 tablet:gap-6 tablet:pb-4 desktop:grid-cols-2 desktop:gap-12 desktop:py-6">
          {/* Text content */}
          <div className="relative z-10 mx-auto w-full max-w-2xl text-center desktop:mx-0 desktop:text-right">
            <h1 className="text-[clamp(1.75rem,5vw,3rem)] font-extrabold leading-[1.65] tracking-tight desktop:text-[clamp(2.75rem,4vw,3.4rem)]">
              <span className="block">{lineOne}</span>
              <span className="block text-brand">{lineTwo}</span>
            </h1>

            <p className="mx-auto mt-2 max-w-xl text-sm leading-7 text-white/70 tablet:mt-3 tablet:text-base tablet:leading-8 desktop:mx-0 desktop:mt-5">
              {subtitle}
            </p>

            {children && (
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 tablet:mt-4 tablet:gap-2.5 desktop:mt-7 desktop:justify-start desktop:gap-3">
                {children}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3D photo ring */}
      <div className="relative z-10 mt-[-20px] w-full tablet:mt-[-24px] desktop:mt-[-35px]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-10 bg-gradient-to-b from-[#101114] to-transparent tablet:h-12"
        />

        <PhotoRing
          photos={photos.length > 1 ? photos.slice(1) : photos}
          className="h-[180px] mobile:h-[210px] tablet:h-[250px] desktop:h-[280px]"
        />

        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-7 bg-gradient-to-t from-[#101114] to-transparent tablet:h-8"
        />
      </div>
    </section>
  );
}
