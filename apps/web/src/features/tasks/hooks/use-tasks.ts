"use client";

import { useQuery } from "@tanstack/react-query";
import { PAGINATION } from "@konnekt/config";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";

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

interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

interface TaskListResponse {
  data: TaskData[];
  pagination: PaginationMeta;
}

function buildParams(
  filters: Record<string, string | undefined>,
  page: number,
): URLSearchParams {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("pageSize", String(PAGINATION.DEFAULT_PAGE_SIZE));
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "") params.set(key, value);
  }
  return params;
}

export function useTasks(filters: Record<string, string | undefined> = {}, page = 1) {
  return useQuery({
    queryKey: ["tasks", filters, page],
    queryFn: async (): Promise<TaskListResponse> => {
      const params = buildParams(filters, page);
      const res = await fetchWithAuth(`${API_URL}/api/v1/tasks?${params}`);
      if (!res.ok) throw new Error("Failed to fetch tasks");
      return res.json();
    },
  });
}

export type { TaskData };
