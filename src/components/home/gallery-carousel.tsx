import { useTranslations } from "next-intl";
import { GalleryCard } from "@/src/components/gallery/gallery-card";
import { Carousel } from "@/src/components/shared/carousel";
import { SectionTitle } from "@/src/components/ui/section-title";
import type { Gallery } from "@/src/types";

export function GalleryCarousel({ galleries }: { galleries: Gallery[] }) {
  const t = useTranslations("home");

  return (
    <section aria-labelledby="gallery" className="py-16">
      <div className="page-container">
        <SectionTitle id="gallery" href="/gallery" actionLabel={t("viewAll")}>
          {t("gallery")}
        </SectionTitle>
        <Carousel label={t("gallery")}>
          {galleries.map((gallery) => (
            <div
              key={gallery.id}
              className="min-w-0 flex-[0_0_100%] tablet:flex-[0_0_calc((100%_-_2rem)/2)] desktop:flex-[0_0_calc((100%_-_3.75rem)/4)]"
            >
              <GalleryCard
                gallery={gallery}
                className="h-116! w-full! aspect-3/4"
              />
            </div>
          ))}
        </Carousel>
      </div>
    </section>
  );
}
