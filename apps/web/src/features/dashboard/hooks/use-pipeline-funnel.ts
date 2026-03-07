"use client";

import { useQuery } from "@tanstack/react-query";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";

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
      const res = await fetchWithAuth(`${API_URL}/api/v1/analytics/pipeline-funnel`);
      if (!res.ok) throw new Error("Failed to fetch pipeline funnel");
      return res.json();
    },
  });
}

export type { FunnelStage };
