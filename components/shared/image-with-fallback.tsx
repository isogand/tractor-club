"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

/** next/image that swaps to a placeholder when the source fails (e.g. a broken team logo). */
export function ImageWithFallback({
  src,
  alt,
  fallbackSrc = "/images/placeholder.svg",
  ...props
}: ImageProps & { fallbackSrc?: string }) {
  const [failed, setFailed] = useState(false);
  return <Image {...props} src={failed ? fallbackSrc : src} alt={alt} onError={() => setFailed(true)} />;
}
