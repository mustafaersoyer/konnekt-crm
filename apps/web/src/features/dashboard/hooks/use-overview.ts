"use client";

import { useQuery } from "@tanstack/react-query";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

interface OverviewData {
  totalContacts: number;
  totalCompanies: number;
  openDeals: number;
  openDealValue: number;
  wonRevenue: number;
  openTasks: number;
  overdueTasks: number;
  openTickets: number;
}

export function useOverview() {
  return useQuery({
    queryKey: ["analytics", "overview"],
    queryFn: async (): Promise<{ data: OverviewData }> => {
      const res = await fetch(`${API_URL}/api/v1/analytics/overview`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch overview");
      return res.json();
    },
  });
}

export type { OverviewData };
