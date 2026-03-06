"use client";

import { useQuery } from "@tanstack/react-query";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

interface TicketsBreakdown {
  byStatus: Record<string, number>;
  byPriority: Record<string, number>;
}

export function useTicketsBreakdown() {
  return useQuery({
    queryKey: ["analytics", "tickets-breakdown"],
    queryFn: async (): Promise<{ data: TicketsBreakdown }> => {
      const res = await fetch(`${API_URL}/api/v1/analytics/tickets-breakdown`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch tickets breakdown");
      return res.json();
    },
  });
}

export type { TicketsBreakdown };
