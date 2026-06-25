"use client";

import React, { useState, ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { InterviewProvider } from "@/context/InterviewContext";
import AuthProvider from "@/components/AuthProvider";

export default function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultQueries: {
          staleTime: 60 * 1000,
          retry: 1,
          refetchOnWindowFocus: false,
        },
      } as any)
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <InterviewProvider>{children}</InterviewProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
