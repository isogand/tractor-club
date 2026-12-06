import Image from "next/image";
import { Ornament } from "@/src/components/shared/ornament";
import { siteConfig } from "@/config/site";
import { cn } from "@/src/lib/utils";

// Position + size of the scattered ornaments (percentages of the banner)
const ornaments = [
  "left-[3%] top-[8%] size-16",
  "left-[1%] top-[58%] size-12",
  "left-[16%] top-[64%] size-9",
  "left-[44%] top-[6%] size-8",
  "left-[60%] top-[28%] size-10",
  "left-[86%] top-[70%] size-12",
  "left-[96%] top-[42%] size-8",
];

interface PageBannerProps {
  title: string;
  subtitle?: string;
  /** Your real banner artwork. Without it the dark-red pattern is drawn with CSS. */
  image?: string;
  className?: string;
}

/** Dark-red heading band used by the list pages (gallery, news …). Sits right under the header. */
export function PageBanner({
  title,
  subtitle,
  image,
  className,
}: PageBannerProps) {
  return (
    <section
      className={cn(
        "relative isolate overflow-hidden bg-brand-dark text-white",
        className,
      )}
    >
      {image ? (
        <Image
          src={image}
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover"
        />
      ) : (
        <div aria-hidden className="absolute inset-0 -z-20">
          {ornaments.map((position) => (
            <Ornament
              key={position}
              className={cn("absolute text-brand/30", position)}
            />
          ))}
          <Image
            src={siteConfig.logo}
            alt=""
            width={420}
            height={420}
            className="absolute -bottom-24 left-[24%] opacity-[0.06]"
          />
        </div>
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent to-black/30" />

      <div className="page-container flex min-h-56 items-center py-10 tablet:min-h-75">
        <div>
          <h1 className="flex items-center gap-3 text-4xl font-black tablet:text-5xl">
            <span
              aria-hidden
              className="h-10 w-3 shrink-0 bg-brand [clip-path:polygon(0_0,100%_50%,0_100%)] rtl:-scale-x-100 tablet:h-12"
            />
            {title}
          </h1>
          {subtitle && (
            <p className="mt-3 text-body2 font-medium text-white/90">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
