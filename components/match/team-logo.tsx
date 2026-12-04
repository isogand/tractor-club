
import { ImageWithFallback } from "@/components/shared/image-with-fallback";
import { cn } from "@/lib/utils";

interface TeamLogoProps {
  src: string;
  name: string;
  size?: number;
  decorative?: boolean;
  className?: string;
}

export function TeamLogo({
  src,
  name,
  size = 48,
  decorative = false,
  className,
}: TeamLogoProps) {
  return (
    <ImageWithFallback
      src={src}
      alt={decorative ? "" : name}
      width={size}
      height={size}
      sizes={`${size}px`}
      className={cn(
        "shrink-0 object-contain",
        className,
      )}
      style={{
        width: size,
        height: size,
        objectFit: "contain",
      }}
    />
  );
}
