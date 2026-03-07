"use client";

import { useQuery } from "@tanstack/react-query";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";

interface RevenuePoint {
  date: string;
  revenue: number;
}

export function useRevenueChart(period: string = "30d") {
  return useQuery({
    queryKey: ["analytics", "revenue-over-time", period],
    queryFn: async (): Promise<{ data: RevenuePoint[] }> => {
      const res = await fetchWithAuth(
        `${API_URL}/api/v1/analytics/revenue-over-time?period=${period}`,
      );
      if (!res.ok) throw new Error("Failed to fetch revenue chart");
      return res.json();
    },
  });
}
