"use client";

import { useQuery } from "@tanstack/react-query";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";

interface StageData {
  id: string;
  name: string;
  color: string;
  probability: number;
  position: number;
  isWon: boolean;
  isLost: boolean;
}

interface PipelineData {
  id: string;
  name: string;
  isDefault: boolean;
  stages: StageData[];
  createdAt: string;
  updatedAt: string;
}

export function usePipelines() {
  return useQuery({
    queryKey: ["pipelines"],
    queryFn: async (): Promise<{ data: PipelineData[] }> => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/deals/pipelines`);
      if (!res.ok) throw new Error("Failed to fetch pipelines");
      return res.json();
    },
  });
}

export type { PipelineData, StageData };
