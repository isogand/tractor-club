import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/src/lib/utils";
import { asset } from "@/src/lib/asset";

interface HeroImageProps {
  src: string;
  slogan?: string;
  /** Outline (hollow) lettering like the original. Best for Latin text only. */
  outlined?: boolean;
  /** Which part of the photo stays visible when cropped, e.g. "center 30%" */
  objectPosition?: string;
  /** e.g. <NewsTicker />, straddles the bottom edge of the hero */
  children?: ReactNode;
}

export function HeroImage({
  src,
  slogan,
  outlined = false,
  objectPosition = "center",
  children,
}: HeroImageProps) {
  return (
    // No overflow-hidden here: the ticker must be allowed to hang below the photo
    <section className="relative -mt-(--extra-h) desktop:-mt-(--header-h) text-white w-full h-full py-11">
      <div className="relative isolate flex min-h-[70svh] items-center justify-center overflow-hidden desktop:min-h-[85svh]">
        <Image
          src={src}
          alt=""
          fill
          priority
          sizes="100vw"
          quality={85}
          className="-z-20 object-cover"
          style={{ objectPosition }}
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/75 via-black/30 to-black/50" />

        {slogan && (
          <div className="absolute inset-0 grid place-items-center px-4 pt-(--header-h)">
            <Image
              src={asset("/images/home/hero-image.svg")}
              alt={slogan}
              width={819}
              height={115}
              priority
              className="h-auto w-full max-w-204.75 object-contain"
            />
          </div>
        )}
      </div>

      {children && (
        // Normal flow, full width. -mt-7 pulls the 56px-tall ticker half over the photo.
        <div className="relative z-10 -mt-7 mb-8 px-4 tablet:px-8">
          <div className="mx-auto w-full max-w-324">{children}</div>
        </div>
      )}
    </section>
  );
}
