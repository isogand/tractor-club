import { TeamLogo } from "./team-logo";

export function TeamBlock({
  name,
  logo,
  size = 64,
}: {
  name: string;
  logo: string;
  size?: number;
}) {
  return (
    <div
      className="
        flex min-w-0 flex-col
        items-center gap-2
        text-center
      "
    >
      <TeamLogo
        src={logo}
        name={name}
        size={size}
        decorative
        className="object-contain"
      />

      {/* no fixed text color: it inherits from the parent (white on hero/cards, foreground on rows) */}
      <span
        className="
          max-w-full truncate
          text-sm font-bold
          leading-6
        "
      >
        {name}
      </span>
    </div>
  );
}
