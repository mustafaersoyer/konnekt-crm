"use client";

import { useQuery } from "@tanstack/react-query";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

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
      const res = await fetch(`${API_URL}/api/v1/deals/pipelines`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch pipelines");
      return res.json();
    },
  });
}

export type { PipelineData, StageData };
