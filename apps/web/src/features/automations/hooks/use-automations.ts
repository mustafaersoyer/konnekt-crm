"use client";

import { useQuery } from "@tanstack/react-query";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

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
      const res = await fetch(`${API_URL}/api/v1/automations`, {
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Failed to fetch automations");
      }

      return res.json();
    },
  });
}
