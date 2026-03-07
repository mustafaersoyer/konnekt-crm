"use client";

import { useQuery } from "@tanstack/react-query";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";

export interface WebhookData {
  id: string;
  url: string;
  events: string[];
  isActive: boolean;
  lastTriggeredAt: string | null;
  failureCount: number;
  createdAt: string;
  updatedAt: string;
}

export function useWebhooks() {
  return useQuery({
    queryKey: ["webhooks"],
    queryFn: async (): Promise<{ data: WebhookData[] }> => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/webhooks`);
      if (!res.ok) throw new Error("Failed to fetch webhooks");
      return res.json();
    },
  });
}
