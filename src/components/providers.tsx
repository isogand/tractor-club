"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "next-themes";
import { useState, type ReactNode } from "react";
import { Toaster } from "@/src/components/ui/sonner";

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

  // return (
  //   <SessionProvider>
  //     {/* attribute="data-theme" matches the CSS variables in globals.css */}
  //     <ThemeProvider
  //       attribute="data-theme"
  //       defaultTheme="system"
  //       enableSystem
  //       disableTransitionOnChange
  //     >
  //       <QueryClientProvider client={queryClient}>
  //         {children}
  //         <Toaster />
  //       </QueryClientProvider>
  //     </ThemeProvider>
  //   </SessionProvider>
  // );
  return (
    <ThemeProvider
      attribute="data-theme"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
