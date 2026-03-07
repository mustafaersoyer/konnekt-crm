"use client";

import { useQuery } from "@tanstack/react-query";
import { PAGINATION } from "@konnekt/config";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";

interface TicketData {
  id: string;
  subject: string;
  description: string | null;
  status: "open" | "in_progress" | "waiting" | "resolved" | "closed";
  priority: "low" | "medium" | "high" | "urgent";
  contactId: string | null;
  companyId: string | null;
  assigneeId: string | null;
  tags: string[] | null;
  customFields: Record<string, unknown>;
  resolvedAt: string | null;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

interface TicketListResponse {
  data: TicketData[];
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

export function useTickets(filters: Record<string, string | undefined> = {}, page = 1) {
  return useQuery({
    queryKey: ["tickets", filters, page],
    queryFn: async (): Promise<TicketListResponse> => {
      const params = buildParams(filters, page);
      const res = await fetchWithAuth(`${API_URL}/api/v1/tickets?${params}`);
      if (!res.ok) throw new Error("Failed to fetch tickets");
      return res.json();
    },
  });
}

export type { TicketData };
