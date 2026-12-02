"use client";

import { useTranslations } from "next-intl";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
import { useRouter } from "@/i18n/navigation";

/** "Senior team / Academy …" picker: navigates to /team/[squad]. */
export function SquadSelect({
  squads,
  current,
}: {
  squads: { slug: string; label: string }[];
  current: string;
}) {
  const t = useTranslations("positions");
  const router = useRouter();
  return (
    <div></div>
    // <Select value={current} onValueChange={(slug) => router.push(`/team/${slug}`)}>
    //   <SelectTrigger aria-label={t("squad")} className="h-11 w-48">
    //     <SelectValue />
    //   </SelectTrigger>
    //   <SelectContent>
    //     {squads.map((s) => (
    //       <SelectItem key={s.slug} value={s.slug}>
    //         {s.label}
    //       </SelectItem>
    //     ))}
    //   </SelectContent>
    // </Select>
  );
}
