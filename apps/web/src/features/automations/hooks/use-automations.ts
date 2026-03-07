"use client";

import { useQuery } from "@tanstack/react-query";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";

export interface AutomationData {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  triggerType: string;
  triggerConfig: Record<string, unknown>;
  conditions: unknown[];
  actions: unknown[];
  executionCount: number;
  lastExecutedAt: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface AutomationListResponse {
  data: AutomationData[];
}

export function useAutomations() {
  return useQuery({
    queryKey: ["automations"],
    queryFn: async (): Promise<AutomationListResponse> => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/automations`);

      if (!res.ok) {
        throw new Error("Failed to fetch automations");
      }

      return res.json();
    },
  });
}
