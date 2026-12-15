"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/src/components/ui/button";
import { useRouter } from "@/src/i18n/navigation";
import { asset } from "@/src/lib/asset";

/** For a pending order: asks the gateway again and refreshes the page. */
export function CheckPaymentButton({ number }: { number: string }) {
  const t = useTranslations("shop");
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function check() {
    if (busy) return;
    setBusy(true);
    try {
      const response = await fetch(asset(`/api/shop/orders/${number}/check`), {
        method: "POST",
      });
      if (!response.ok) throw new Error("request failed");
      router.refresh();
    } catch {
      toast.error(t("orders.checkFailed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      onClick={check}
      disabled={busy}
      aria-busy={busy}
      variant="outline"
      className="mt-4"
    >
      {busy && (
        <span
          aria-hidden
          className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {busy ? t("orders.checking") : t("orders.checkPayment")}
    </Button>
  );
}
