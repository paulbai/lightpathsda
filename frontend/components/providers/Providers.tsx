"use client";
// components/providers/Providers.tsx — client providers mounted in root layout:
// React Query (server state) + DeviceProvider (identity).
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

import { DeviceProvider } from "@/components/providers/DeviceProvider";
import { ServiceWorkerRegister } from "@/components/providers/ServiceWorkerRegister";

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 60_000, refetchOnWindowFocus: false, retry: 1 },
        },
      }),
  );

  return (
    <QueryClientProvider client={client}>
      <DeviceProvider>
        {children}
        <ServiceWorkerRegister />
      </DeviceProvider>
    </QueryClientProvider>
  );
}
