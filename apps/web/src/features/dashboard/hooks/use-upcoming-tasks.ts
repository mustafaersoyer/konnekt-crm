"use client";

import { useQuery } from "@tanstack/react-query";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";

interface UpcomingTask {
  id: string;
  title: string;
  dueDate: string | null;
  priority: string;
  status: string;
}

export function useUpcomingTasks() {
  return useQuery({
    queryKey: ["analytics", "upcoming-tasks"],
    queryFn: async (): Promise<{ data: UpcomingTask[] }> => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/analytics/upcoming-tasks`);
      if (!res.ok) throw new Error("Failed to fetch upcoming tasks");
      return res.json();
    },
  });
}

export type { UpcomingTask };
