"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { useCart } from "@/src/components/shop/cart-provider";
import { useRouter } from "@/src/i18n/navigation";
import { asset } from "@/src/lib/asset";
import { authClient } from "@/src/lib/auth-client";

/**
 * One way to sign out everywhere. Besides ending the session it:
 *  - asks the server to forget this browser ("recently viewed", visitor cookie),
 *  - throws away everything React Query cached (orders, notifications, tickets of that person),
 *  - empties the cart (it lives in localStorage, so it would otherwise stay for the next person on this browser),
 *  - reloads the server components so the header and pages show the signed-out state.
 */
export function useSignOut(redirectTo: string | null = "/") {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { clear: clearCart } = useCart();
  const [pending, setPending] = useState(false);

  const signOut = useCallback(async () => {
    if (pending) return false;
    setPending(true);
    try {
      const { error } = await authClient.signOut();
      if (error) throw error;
      await fetch(asset("/api/session/reset"), { method: "POST", keepalive: true }).catch(() => {});
      queryClient.clear();
      clearCart();
      if (redirectTo) router.replace(redirectTo);
      router.refresh();
      return true;
    } catch {
      setPending(false);
      return false;
    }
  }, [pending, queryClient, clearCart, redirectTo, router]);

  return { signOut, pending };
}
