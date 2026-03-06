"use client";

import { useQuery } from "@tanstack/react-query";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export interface ActivityData {
  id: string;
  type: "note" | "call" | "email" | "meeting" | "task" | "system";
  title: string | null;
  body: string | null;
  metadata: Record<string, unknown>;
  contactId: string | null;
  companyId: string | null;
  dealId: string | null;
  ticketId: string | null;
  createdBy: string;
  createdAt: string;
}

interface ActivityListResponse {
  data: ActivityData[];
  nextCursor: string | null;
  hasMore: boolean;
}

export function useActivities(filters: Record<string, string | undefined> = {}) {
  return useQuery({
    queryKey: ["activities", filters],
    queryFn: async (): Promise<ActivityListResponse> => {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(filters)) {
        if (value !== undefined && value !== "") params.set(key, value);
      }
      const url = `${API_URL}/api/v1/activities${params.toString() ? `?${params}` : ""}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch activities");
      return res.json();
    },
  });
}
