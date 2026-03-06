"use client";

import { useQuery } from "@tanstack/react-query";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

interface TaskData {
  id: string;
  title: string;
  description: string | null;
  status: "todo" | "in_progress" | "done" | "cancelled";
  priority: "low" | "medium" | "high" | "urgent";
  dueDate: string | null;
  completedAt: string | null;
  assigneeId: string | null;
  contactId: string | null;
  dealId: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface TaskListResponse {
  data: TaskData[];
  nextCursor: string | null;
  hasMore: boolean;
}

export function useTasks(filters: Record<string, string | undefined> = {}) {
  return useQuery({
    queryKey: ["tasks", filters],
    queryFn: async (): Promise<TaskListResponse> => {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(filters)) {
        if (value !== undefined && value !== "") params.set(key, value);
      }
      const url = `${API_URL}/api/v1/tasks${params.toString() ? `?${params}` : ""}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch tasks");
      return res.json();
    },
  });
}

export type { TaskData };
