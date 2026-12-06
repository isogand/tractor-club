// "use client";

// import { ArrowLeft, CalendarDays } from "lucide-react";
// import { signIn, useSession } from "next-auth/react";
// import { useLocale, useTranslations } from "next-intl";
// import { useState } from "react";
// import { Button } from "@/components/ui/button";
// import { useRouter } from "@/i18n/navigation";
// import type { RegistrationSlot } from "@/types/academy";
// import { TrialScheduleDialog } from "./trial-schedule-dialog";

// /**
//  * "Register for the trials" sends signed-in users to the registration form (/academy/register, not built yet)
//  * and everyone else to the login page. "Registration schedule" opens the dialog.
//  */
// export function AcademyActions({
//   slots,
// }: {
//   slots: RegistrationSlot[] | null;
// }) {
//   const t = useTranslations("academyPage");
//   const locale = useLocale();
//   const router = useRouter();
//   const { status } = useSession();
//   const [scheduleOpen, setScheduleOpen] = useState(false);

//   function register() {
//     if (status === "authenticated") router.push("/academy/register");
//     else
//       void signIn(
//         "keycloak",
//         { callbackUrl: window.location.href },
//         { ui_locales: locale },
//       );
//   }

//   return (
//     <>
//       <div className="flex flex-wrap items-center justify-center gap-3">
//         <Button size="lg" onClick={register} className="min-w-44">
//           {t("register")}
//           <ArrowLeft className="ltr:rotate-180" aria-hidden />
//         </Button>
//         <Button
//           size="lg"
//           variant="outline"
//           onClick={() => setScheduleOpen(true)}
//           className="min-w-44 border-white/50 text-white hover:bg-white/10"
//         >
//           <CalendarDays aria-hidden />
//           {t("schedule")}
//         </Button>
//       </div>

//       <TrialScheduleDialog
//         open={scheduleOpen}
//         onClose={() => setScheduleOpen(false)}
//         slots={slots}
//       />
//     </>
//   );
// }

"use client";

import { CalendarDays } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/src/components/ui/button";
import type { RegistrationSlot } from "@/src/types/academy";
import { TrialScheduleDialog } from "./trial-schedule-dialog";

export function AcademyActions({
  slots,
}: {
  slots: RegistrationSlot[] | null;
}) {
  const t = useTranslations("academyPage");
  const [scheduleOpen, setScheduleOpen] = useState(false);

  return (
    <>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button size="lg" disabled className="min-w-44">
          {t("register")}
        </Button>

        <Button
          size="lg"
          variant="outline"
          onClick={() => setScheduleOpen(true)}
          className="min-w-44 border-border text-foreground hover:bg-foreground/5"
        >
          <CalendarDays aria-hidden />
          {t("schedule")}
        </Button>
      </div>

      <TrialScheduleDialog
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        slots={slots}
      />
    </>
  );
}
