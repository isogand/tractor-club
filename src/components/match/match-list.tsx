"use client";

import { useLocale, useTranslations } from "next-intl";
import { useMemo } from "react";
// import {
//   Accordion,
//   AccordionContent,
//   AccordionItem,
//   AccordionTrigger,
// } from "@/components/ui/accordion";
import { TitleMarker } from "@/src/components/ui/section-title";
import { formatMonthYear } from "@/src/lib/format";
import type { Match } from "@/src/types";
import { MatchRow } from "./match-row";

/** Matches grouped by month (input must already be sorted). The first month starts open. */
export function MatchList({ matches }: { matches: Match[] }) {
  const t = useTranslations("match");
  const locale = useLocale();

  const groups = useMemo(() => {
    const map = new Map<string, Match[]>();
    for (const match of matches) {
      const key = formatMonthYear(match.kickoff, locale);
      const bucket = map.get(key);
      if (bucket) bucket.push(match);
      else map.set(key, [match]);
    }
    return [...map];
  }, [matches, locale]);

  if (groups.length === 0) {
    return (
      <p className="py-16 text-center text-muted-foreground">{t("empty")}</p>
    );
  }

  return (
    <div></div>
    // <Accordion type="multiple" defaultValue={[groups[0][0]]}>
    //   {groups.map(([month, items]) => (
    //     <AccordionItem key={month} value={month} className="border-b border-border">
    //       <AccordionTrigger className="py-6 text-title hover:no-underline">
    //         <span className="flex items-center gap-3">
    //           <TitleMarker />
    //           {month}
    //         </span>
    //       </AccordionTrigger>
    //       <AccordionContent>
    //         <ul className="space-y-4 pb-6">
    //           {items.map((match) => (
    //             <li key={match.id}>
    //               <MatchRow match={match} />
    //             </li>
    //           ))}
    //         </ul>
    //       </AccordionContent>
    //     </AccordionItem>
    //   ))}
    // </Accordion>
  );
}
