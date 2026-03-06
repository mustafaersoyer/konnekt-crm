"use client";

import { useQuery } from "@tanstack/react-query";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

interface FunnelStage {
  stageId: string;
  stageName: string;
  color: string;
  position: number;
  dealCount: number;
  totalValue: number;
}

export function usePipelineFunnel() {
  return useQuery({
    queryKey: ["analytics", "pipeline-funnel"],
    queryFn: async (): Promise<{ data: FunnelStage[] }> => {
      const res = await fetch(`${API_URL}/api/v1/analytics/pipeline-funnel`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch pipeline funnel");
      return res.json();
    },
  });
}

export type { FunnelStage };
