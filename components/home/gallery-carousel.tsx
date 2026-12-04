import { useTranslations } from "next-intl";
import { GalleryCard } from "@/components/gallery/gallery-card";
import { Carousel } from "@/components/shared/carousel";
import { SectionTitle } from "@/components/ui/section-title";
import type { Gallery } from "@/types";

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
            <GalleryCard
              key={gallery.id}
              gallery={gallery}
              className="w-77.5! h-116! aspect-3/4"
            />
          ))}
        </Carousel>
      </div>
    </section>
  );
}
