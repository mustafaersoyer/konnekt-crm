"use client";

import { useQuery } from "@tanstack/react-query";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";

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
      const res = await fetchWithAuth(`${API_URL}/api/v1/analytics/overview`);
      if (!res.ok) throw new Error("Failed to fetch overview");
      return res.json();
    },
  });
}

export type { OverviewData };
