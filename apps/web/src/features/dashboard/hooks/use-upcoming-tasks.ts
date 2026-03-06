"use client";

import { useQuery } from "@tanstack/react-query";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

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
      const res = await fetch(`${API_URL}/api/v1/analytics/upcoming-tasks`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch upcoming tasks");
      return res.json();
    },
  });
}

export type { UpcomingTask };
