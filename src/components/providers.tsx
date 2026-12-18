"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { useState, type ReactNode } from "react";
import { PwaRegister } from "@/src/components/pwa/pwa-register";
import { Toaster } from "@/src/components/ui/sonner";
import { CartProvider } from "@/src/components/shop/cart-provider";
import { RouteProgress } from "@/src/components/shared/route-progress";

export function Providers({ children }: { children: ReactNode }) {
  // One QueryClient per browser tab; created lazily so it is not shared between requests
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 60_000, refetchOnWindowFocus: false },
        },
      }),
  );
  return (
    <ThemeProvider
      attribute="data-theme"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <QueryClientProvider client={queryClient}>
        <CartProvider>{children}</CartProvider>
        <Toaster />
        <RouteProgress />
        <PwaRegister />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
