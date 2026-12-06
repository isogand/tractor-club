import { useLocale, useTranslations } from "next-intl";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { Button } from "@/src/components/ui/button";
import { Link } from "@/src/i18n/navigation";

import { useId } from "react";

function FootballPhotoBall({ images }: { images: string[] }) {
  const id = useId().replace(/:/g, "");

  if (!images.length) return null;

  const width = 500;
  const height = 500;
  const center = 250;
  const radius = 242;

  // نامنظم کردن مرز قطعات برای جلوگیری از ظاهر شبکه‌ای
  const columns = 8;
  const rows = 5;
  const points = Array.from({ length: rows + 1 }, (_, row) =>
    Array.from({ length: columns + 1 }, (_, col) => {
      const jitterX =
        col === 0 || col === columns ? 0 : Math.sin(row * 13 + col * 7) * 10;

      const jitterY =
        row === 0 || row === rows ? 0 : Math.cos(row * 9 + col * 11) * 10;

      return {
        x: (col / columns) * width + jitterX,
        y: (row / rows) * height + jitterY,
      };
    }),
  );

  const tiles = Array.from({ length: 40 }, (_, index) => {
    const row = Math.floor(index / columns);
    const col = index % columns;

    const corners = [
      points[row][col],
      points[row][col + 1],
      points[row + 1][col + 1],
      points[row + 1][col],
    ];

    const polygon = corners.map((point) => `${point.x},${point.y}`).join(" ");

    return {
      polygon,
      src: images[index % images.length],
    };
  });

  return (
    <div className="relative mx-auto w-full max-w-[470px]">
      <svg
        viewBox="0 0 500 500"
        role="img"
        aria-label="تصاویر آکادمی فوتبال تراکتور"
        className="h-auto w-full overflow-visible drop-shadow-[0_28px_28px_rgba(0,0,0,0.25)]"
      >
        <defs>
          <clipPath id={`${id}-sphere`}>
            <circle cx={center} cy={center} r={radius} />
          </clipPath>

          <radialGradient id={`${id}-light`} cx="28%" cy="20%" r="80%">
            <stop offset="0%" stopColor="white" stopOpacity=".28" />
            <stop offset="55%" stopColor="white" stopOpacity="0" />
            <stop offset="100%" stopColor="#08090c" stopOpacity=".48" />
          </radialGradient>

          <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="white" stopOpacity=".65" />
            <stop offset="50%" stopColor="white" stopOpacity="0" />
            <stop offset="100%" stopColor="#000" stopOpacity=".45" />
          </linearGradient>
        </defs>

        {/* White ball base */}
        <circle cx={center} cy={center} r={radius} fill="#f4f4f4" />

        {/* Photo panels */}
        <g clipPath={`url(#${id}-sphere)`}>
          {tiles.map((tile, index) => (
            <g key={index}>
              <defs>
                <clipPath id={`${id}-tile-${index}`}>
                  <polygon points={tile.polygon} />
                </clipPath>
              </defs>

              <image
                href={tile.src}
                x="0"
                y="0"
                width={width}
                height={height}
                preserveAspectRatio="xMidYMid slice"
                clipPath={`url(#${id}-tile-${index})`}
              />

              <polygon
                points={tile.polygon}
                fill="none"
                stroke="#fff"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            </g>
          ))}

          {/* Spherical lighting */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill={`url(#${id}-light)`}
          />

          <circle
            cx={center}
            cy={center}
            r={radius}
            fill={`url(#${id}-edge)`}
          />
        </g>

        {/* Outer rim */}
        <circle
          cx={center}
          cy={center}
          r={radius - 1}
          fill="none"
          stroke="white"
          strokeOpacity=".65"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}

export function AcademyTeaser({ images }: { images: string[] }) {
  const t = useTranslations("academyPage");
  const locale = useLocale();
  const isRTL = locale === "fa";

  return (
    <section
      aria-labelledby="academy"
      className="overflow-hidden bg-background py-12 tablet:py-16 desktop:py-24"
    >
      <div
        dir={isRTL ? "rtl" : "ltr"}
        className="page-container grid items-center gap-10 desktop:grid-cols-2 desktop:gap-16"
      >
        {/* Football photo ball */}
        <div className="w-full">
          <FootballPhotoBall images={images} />
        </div>

        {/* Content */}
        <div className="flex min-w-0 flex-col items-start gap-5 tablet:gap-6 desktop:gap-7">
          <div className="flex flex-col gap-4">
            <span className="h-1 w-12 rounded-full bg-brand" />

            <h2
              id="academy"
              className="text-2xl font-extrabold leading-[1.7] tracking-tight tablet:text-3xl desktop:text-4xl"
            >
              <span className="block">{t("lineOne")}</span>
              <span className="block text-brand">{t("lineTwo")}</span>
            </h2>

            <p className="max-w-xl text-sm leading-8 text-muted-foreground tablet:text-base">
              {t("subtitle")}
            </p>
          </div>

          <Button
            asChild
            size="lg"
            className="h-12 w-full rounded-xl px-8 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md tablet:w-auto"
          >
            <Link href="/academy">{t("register")}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
