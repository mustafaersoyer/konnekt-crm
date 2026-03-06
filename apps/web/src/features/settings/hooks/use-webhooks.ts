"use client";

import { useQuery } from "@tanstack/react-query";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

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
      const res = await fetch(`${API_URL}/api/v1/webhooks`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch webhooks");
      return res.json();
    },
  });
}
