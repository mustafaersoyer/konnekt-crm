"use client";

import { useQuery } from "@tanstack/react-query";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

interface RevenuePoint {
  date: string;
  revenue: number;
}

export function useRevenueChart(period: string = "30d") {
  return useQuery({
    queryKey: ["analytics", "revenue-over-time", period],
    queryFn: async (): Promise<{ data: RevenuePoint[] }> => {
      const res = await fetch(
        `${API_URL}/api/v1/analytics/revenue-over-time?period=${period}`,
        { credentials: "include" },
      );
      if (!res.ok) throw new Error("Failed to fetch revenue chart");
      return res.json();
    },
  });
}
