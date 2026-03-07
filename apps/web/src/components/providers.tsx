"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { CommandPalette } from "@/components/command-palette";
import { SSEProvider } from "@/components/sse-provider";
import { AuthProvider } from "@/components/auth-provider";
import { useTheme } from "next-themes";

interface ProvidersProps {
  children: ReactNode;
}

function ThemedToaster() {
  const { resolvedTheme } = useTheme();
  return (
    <Toaster
      position="bottom-right"
      richColors
      theme={(resolvedTheme as "light" | "dark") ?? "system"}
    />
  );
}

export function Providers({ children }: ProvidersProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <SSEProvider workspaceId={undefined}>
            {children}
            <ThemedToaster />
            <CommandPalette />
          </SSEProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
