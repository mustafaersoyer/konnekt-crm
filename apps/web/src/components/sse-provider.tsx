"use client";

import { useSSE } from "@/hooks/use-sse";

interface SSEProviderProps {
  workspaceId: string | undefined;
  children: React.ReactNode;
}

export function SSEProvider({ workspaceId, children }: SSEProviderProps) {
  useSSE({ workspaceId, enabled: !!workspaceId });
  return <>{children}</>;
}
