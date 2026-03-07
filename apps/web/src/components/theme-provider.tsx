"use client";

import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { useEffect } from "react";
import { useUIStore } from "@/stores/ui.store";

function ThemeSync() {
  const { theme } = useTheme();
  const setTheme = useUIStore((s) => s.setTheme);

  useEffect(() => {
    if (theme) setTheme(theme as "light" | "dark" | "system");
  }, [theme, setTheme]);

  return null;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      storageKey="relate-theme"
    >
      <ThemeSync />
      {children}
    </NextThemesProvider>
  );
}
