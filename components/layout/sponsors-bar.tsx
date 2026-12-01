
const sponsors = [
  {
    name: "Sponsor 1",
    logo: "/images/sponsors/daricgroup.svg",
  },
  {
    name: "Sponsor 2",
    logo: "/images/sponsors/daricgroup.svg",
  },
  {
    name: "Sponsor 3",
    logo: "/images/sponsors/daricgroup.svg",
  },
  {
    name: "Sponsor 4",
    logo: "/images/sponsors/daricgroup.svg",
  },
  {
    name: "ATA",
    logo: "/images/sponsors/daricgroup.svg",
  },
];

export function SponsorsBar() {
  return (
    <section
      aria-label="Sponsors"
      className="w-full bg-[#080808]"
    >
      <div className="mx-auto flex min-h-[164px] items-center justify-center gap-20 px-6 py-8 max-tablet:gap-8">
        {sponsors.map((sponsor) => (
          <div
            key={sponsor.name}
            title={sponsor.name}
            className="group flex size-[72px] shrink-0 items-center justify-center max-tablet:size-12"
          >
            <span
              aria-hidden="true"
              className="size-full bg-[#404040] transition-colors duration-300 group-hover:bg-[#facc15]"
              style={{
                maskImage: `url("${sponsor.logo}")`,
                WebkitMaskImage: `url("${sponsor.logo}")`,
                maskRepeat: "no-repeat",
                WebkitMaskRepeat: "no-repeat",
                maskPosition: "center",
                WebkitMaskPosition: "center",
                maskSize: "contain",
                WebkitMaskSize: "contain",
                maskMode: "alpha",
              }}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
