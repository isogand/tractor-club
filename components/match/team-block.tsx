import { TeamLogo } from "./team-logo";

export function TeamBlock({ name, logo, size = 72 }: { name: string; logo: string; size?: number }) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <TeamLogo src={logo} name={name} size={size} decorative />
      <span className="font-bold">{name}</span>
    </div>
  );
}
