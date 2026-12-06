"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/src/lib/utils";
// Geometry in px. The photos sit on the inside wall of a cylinder that is seen from its centre:
// the ones in the middle are far (small), the ones at the sides are near (big) and angled inward.
// That is the curve of the live site. Turning the cylinder is what makes the photos scroll.
// Geometry in px.
const PERSPECTIVE = 1000;
const RADIUS = 1100;
const ITEM_W = 304;
const ITEM_H = 410;
const SLOTS = 22;
const STEP = 360 / SLOTS;

/**
 * Auto-scrolling, curved photo strip. Needs the ring-spin keyframes and the
 * animate-ring-spin utility in tailwind.config.ts (see the README of this change).
 * Hover pauses it; with "reduce motion" on, the global rule in globals.css stops it.
 */

function RingPhoto({ src }: { src: string }) {
  const [hasError, setHasError] = useState(false);

  return (
    <div className="absolute inset-0 overflow-hidden bg-muted">
      {!hasError && (
        <Image
          src={src}
          alt=""
          fill
          sizes={`${ITEM_W}px`}
          className="object-cover"
          onError={() => setHasError(true)}
        />
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
    </div>
  );
}

export function PhotoRing({
  photos,
  className,
}: {
  photos: string[];
  className?: string;
}) {
  if (photos.length === 0) return null;

  return (
    <div
      aria-hidden
      className={cn("relative h-80 w-full overflow-hidden", className)}
      style={{ perspective: PERSPECTIVE }}
    >
      <div
        className="absolute left-1/2 top-1/2 animate-ring-spin hover:[animation-play-state:paused]"
        style={{
          width: ITEM_W,
          height: ITEM_H,
          marginLeft: -ITEM_W / 2,
          marginTop: -ITEM_H / 2,
          transformStyle: "preserve-3d",
        }}
      >
        {Array.from({ length: SLOTS }, (_, index) => (
          <div
            key={index}
            className="absolute inset-0 overflow-hidden ring-1 ring-black/60"
            style={{
              transform: `rotateY(${index * STEP}deg) translateZ(${-RADIUS}px)`,
              backfaceVisibility: "hidden",
            }}
          >
            <RingPhoto src={photos[index % photos.length]} />
          </div>
        ))}
      </div>
    </div>
  );
}
