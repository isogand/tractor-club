"use client";

import Image from "next/image";
import { useEffect, useState, type ReactNode } from "react";

interface HeroVideoProps {
  slogan: string;
  poster: string;
  videoSrc: string;
  /** e.g. <NewsTicker /> pinned to the bottom of the hero */
  children?: ReactNode;
}

/**
 * Full-bleed hero. The poster is always rendered; the video is only mounted on wide screens
 * and never when the user has Data Saver on, so phones do not download the mp4.
 * Slides under the transparent header with -mt-[var(--header-h)].
 */
export function HeroVideo({ slogan, poster, videoSrc, children }: HeroVideoProps) {
  const [showVideo, setShowVideo] = useState(false);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1200px)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
   // eslint-disable-next-line react-hooks/set-state-in-effect
    setShowVideo(wide && !saveData);
  }, []);

  return (
    <section className="relative isolate -mt-[var(--header-h)] flex min-h-[100svh] items-center justify-center overflow-hidden text-white desktop:min-h-[85svh]">
      <Image src={poster} alt="" fill priority sizes="100vw" className="-z-30 object-cover" />
      {showVideo && (
        <video
          src={videoSrc}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden
          className="absolute inset-0 -z-20 size-full object-cover"
        />
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/30 to-black/50" />

      <h1 className="page-container text-center text-display drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)]">{slogan}</h1>

      {children && (
        <div className="absolute inset-x-0 bottom-6">
          <div className="page-container">{children}</div>
        </div>
      )}
    </section>
  );
}
