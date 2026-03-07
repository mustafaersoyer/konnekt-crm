"use client";

import { useQuery } from "@tanstack/react-query";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";

interface RecentActivity {
  id: string;
  type: string;
  title: string | null;
  body: string | null;
  createdAt: string;
  contactId: string | null;
  companyId: string | null;
  dealId: string | null;
}

export function useRecentActivity() {
  return useQuery({
    queryKey: ["analytics", "recent-activity"],
    queryFn: async (): Promise<{ data: RecentActivity[] }> => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/analytics/recent-activity`);
      if (!res.ok) throw new Error("Failed to fetch recent activity");
      return res.json();
    },
  });
}

export type { RecentActivity };
