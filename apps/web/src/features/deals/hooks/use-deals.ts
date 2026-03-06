"use client";

import { useQuery } from "@tanstack/react-query";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

interface DealData {
  id: string;
  title: string;
  value: number | null;
  currency: string;
  pipelineId: string;
  stageId: string;
  probability: number | null;
  position: number;
  contactId: string | null;
  companyId: string | null;
  ownerId: string | null;
  expectedClose: string | null;
  wonAt: string | null;
  lostAt: string | null;
  lostReason: string | null;
  customFields: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

interface DealListResponse {
  data: DealData[];
  nextCursor: string | null;
  hasMore: boolean;
}

export function useDeals(filters: Record<string, string | undefined> = {}) {
  return useQuery({
    queryKey: ["deals", filters],
    queryFn: async (): Promise<DealListResponse> => {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(filters)) {
        if (value !== undefined && value !== "") params.set(key, value);
      }
      const url = `${API_URL}/api/v1/deals${params.toString() ? `?${params}` : ""}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch deals");
      return res.json();
    },
  });
}

export function useDeal(id: string) {
  return useQuery({
    queryKey: ["deals", id],
    queryFn: async (): Promise<{ data: DealData }> => {
      const res = await fetch(`${API_URL}/api/v1/deals/${id}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch deal");
      return res.json();
    },
    enabled: !!id,
  });
}

export type { DealData };
