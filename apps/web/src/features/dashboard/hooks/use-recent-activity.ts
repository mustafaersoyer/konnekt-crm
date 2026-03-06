"use client";

import { useQuery } from "@tanstack/react-query";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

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
      const res = await fetch(`${API_URL}/api/v1/analytics/recent-activity`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch recent activity");
      return res.json();
    },
  });
}

export type { RecentActivity };
