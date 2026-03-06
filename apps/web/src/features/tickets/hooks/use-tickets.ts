"use client";

import { useQuery } from "@tanstack/react-query";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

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

interface TicketListResponse {
  data: TicketData[];
  nextCursor: string | null;
  hasMore: boolean;
}

export function useTickets(filters: Record<string, string | undefined> = {}) {
  return useQuery({
    queryKey: ["tickets", filters],
    queryFn: async (): Promise<TicketListResponse> => {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(filters)) {
        if (value !== undefined && value !== "") params.set(key, value);
      }
      const url = `${API_URL}/api/v1/tickets${params.toString() ? `?${params}` : ""}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch tickets");
      return res.json();
    },
  });
}

export type { TicketData };
