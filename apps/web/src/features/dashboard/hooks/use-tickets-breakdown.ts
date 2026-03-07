"use client";

import { useQuery } from "@tanstack/react-query";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";

interface TicketsBreakdown {
  byStatus: Record<string, number>;
  byPriority: Record<string, number>;
}

export function useTicketsBreakdown() {
  return useQuery({
    queryKey: ["analytics", "tickets-breakdown"],
    queryFn: async (): Promise<{ data: TicketsBreakdown }> => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/analytics/tickets-breakdown`);
      if (!res.ok) throw new Error("Failed to fetch tickets breakdown");
      return res.json();
    },
  });
}

export type { TicketsBreakdown };
