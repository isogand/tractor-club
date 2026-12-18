"use client";

import { AddToCalendar } from "@/src/components/match/add-to-calendar";
import { Skeleton } from "@/src/components/ui/skeleton";
import type { PredictionsData } from "@/src/lib/queries/predictions";
import type { Match } from "@/src/types";
import { PredictBox } from "./predict-box";

/** The strip under an upcoming match: predict the score on one side, add to calendar on the other. */
export function MatchExtras({ match, data }: { match: Match; data?: PredictionsData }) {
  const mine = data?.mine[match.id];
  return (
    <div className="flex flex-col gap-4 tablet:flex-row tablet:items-center tablet:justify-between">
      <div className="min-w-0 flex-1">
        {data ? (
          // remount when the saved value changes, so the steppers always start from what was saved
          <PredictBox key={mine ? `${mine.club}-${mine.opponent}` : "new"} match={match} mine={mine} crowd={data.crowd[match.id]} signedIn={data.signedIn} />
        ) : (
          <Skeleton className="h-16 w-full rounded-xl" />
        )}
      </div>
      <AddToCalendar match={match} className="shrink-0 tablet:self-start" />
    </div>
  );
}
