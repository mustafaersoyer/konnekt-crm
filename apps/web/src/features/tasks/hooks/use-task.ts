"use client";

import { useQuery } from "@tanstack/react-query";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";
import type { TaskData } from "./use-tasks";

interface TaskResponse {
  data: TaskData;
}

export function useTask(id: string) {
  return useQuery({
    queryKey: ["tasks", id],
    queryFn: async (): Promise<TaskResponse> => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/tasks/${id}`);
      if (!res.ok) throw new Error("Failed to fetch task");
      return res.json();
    },
    enabled: !!id,
  });
}
