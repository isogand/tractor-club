"use client";

import { Check, Lock, Minus, Plus, Trophy, Users } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/src/components/ui/button";
import { Link } from "@/src/i18n/navigation";
import { formatNumber } from "@/src/lib/format";
import { SaveError, useSavePrediction, type Crowd, type MyPrediction } from "@/src/lib/queries/predictions";
import { cn } from "@/src/lib/utils";
import type { Match } from "@/src/types";

const MAX = 9;

function Stepper({ value, onChange, team, disabled }: { value: number; onChange: (n: number) => void; team: string; disabled?: boolean }) {
  const t = useTranslations("match.predict");
  const locale = useLocale();
  const round = "grid size-11 place-items-center rounded-full border border-border bg-background transition-colors hover:bg-muted active:scale-95 disabled:opacity-40 disabled:hover:bg-background";
  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className="max-w-24 truncate text-xs text-muted-foreground">{team}</span>
      <div className="flex items-center gap-2">
        <button type="button" className={round} disabled={disabled || value <= 0} onClick={() => onChange(value - 1)} aria-label={t("dec", { team })}>
          <Minus className="size-4" aria-hidden />
        </button>
        <output aria-live="polite" className="w-9 text-center text-3xl font-black tabular-nums">{formatNumber(value, locale)}</output>
        <button type="button" className={round} disabled={disabled || value >= MAX} onClick={() => onChange(value + 1)} aria-label={t("inc", { team })}>
          <Plus className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}

/** Win / draw / loss shares of all the fans who predicted this match. Hidden until there are enough votes to mean something. */
export function CrowdBar({ crowd }: { crowd?: Crowd }) {
  const t = useTranslations("match.predict");
  const locale = useLocale();
  if (!crowd || crowd.total < 5) return null;
  const pct = (n: number) => Math.round((n / crowd.total) * 100);
  const parts = [
    { key: "win", n: crowd.win, color: "bg-win" },
    { key: "draw", n: crowd.draw, color: "bg-draw" },
    { key: "loss", n: crowd.loss, color: "bg-loss" },
  ] as const;
  return (
    <div className="w-full">
      <div className="flex h-2 overflow-hidden rounded-full bg-muted" role="img" aria-label={parts.map((p) => `${t(p.key)} ${formatNumber(pct(p.n), locale)}%`).join("، ")}>
        {parts.map((p) => p.n > 0 && <span key={p.key} className={cn(p.color, "transition-[width] duration-500")} style={{ width: `${pct(p.n)}%` }} />)}
      </div>
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="flex gap-3 tabular-nums">
          {parts.map((p) => (
            <span key={p.key} className="inline-flex items-center gap-1">
              <span aria-hidden className={cn("size-2 rounded-full", p.color)} />
              {t(p.key)} {formatNumber(pct(p.n), locale)}٪
            </span>
          ))}
        </span>
        <span className="inline-flex items-center gap-1"><Users className="size-3.5" aria-hidden />{t("crowd", { count: formatNumber(crowd.total, locale) })}</span>
      </div>
    </div>
  );
}

/**
 * The prediction control of one upcoming match. The team order follows the match row
 * (home first), but the saved value is always "Tractor goals / opponent goals".
 */
export function PredictBox({ match, mine, crowd, signedIn }: { match: Match; mine?: MyPrediction; crowd?: Crowd; signedIn: boolean }) {
  const t = useTranslations("match");
  const tp = useTranslations("match.predict");
  const locale = useLocale();
  const save = useSavePrediction();

  const [club, setClub] = useState(mine?.club ?? 0);
  const [opp, setOpp] = useState(mine?.opponent ?? 0);
  const saved = mine && mine.club === club && mine.opponent === opp;
  const started = new Date(match.kickoff).getTime() <= Date.now() || match.status !== "upcoming";

  if (!signedIn) {
    return (
      <div className="flex w-full flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Trophy className="size-5 shrink-0 text-brand-text" aria-hidden />
          <p className="text-sm font-medium">{tp("guest")}</p>
          <Button asChild size="sm" className="ms-auto">
            <Link href={`/login?next=${encodeURIComponent("/match-center/upcoming")}`}>{tp("login")}</Link>
          </Button>
        </div>
        <CrowdBar crowd={crowd} />
      </div>
    );
  }

  if (started) {
    return (
      <div className="flex w-full flex-col gap-3">
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Lock className="size-4" aria-hidden />
          {mine
            ? `${tp("yourPick")}: ${formatNumber(mine.club, locale)} - ${formatNumber(mine.opponent, locale)}`
            : tp("locked")}
        </p>
        <CrowdBar crowd={crowd} />
      </div>
    );
  }

  const [home, away] = match.isHome
    ? [{ name: t("club"), value: club, set: setClub }, { name: match.opponent.name, value: opp, set: setOpp }]
    : [{ name: match.opponent.name, value: opp, set: setOpp }, { name: t("club"), value: club, set: setClub }];

  async function submit() {
    try {
      await save.mutateAsync({ matchId: match.id, club, opponent: opp });
      toast.success(tp("savedToast"));
    } catch (e) {
      toast.error(e instanceof SaveError && e.code === "locked" ? tp("closed") : tp("failed"));
    }
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold">
            <Trophy className="size-4 text-brand-text" aria-hidden />
            {tp("title")}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">{tp("hint")}</p>
        </div>

        <div className="flex items-end gap-4">
          <Stepper team={home.name} value={home.value} onChange={home.set} disabled={save.isPending} />
          <span aria-hidden className="pb-2 text-xl font-bold text-muted-foreground">–</span>
          <Stepper team={away.name} value={away.value} onChange={away.set} disabled={save.isPending} />
        </div>

        <Button
          onClick={submit}
          loading={save.isPending}
          disabled={Boolean(saved)}
          variant={saved ? "ghost" : "primary"}
          className={cn("min-w-36", saved && "text-win")}
          startIcon={saved ? <Check /> : undefined}
        >
          {saved ? tp("saved") : mine ? tp("update") : tp("save")}
        </Button>
      </div>
      <CrowdBar crowd={crowd} />
    </div>
  );
}
