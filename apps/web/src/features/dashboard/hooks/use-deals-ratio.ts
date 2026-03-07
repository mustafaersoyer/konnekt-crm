"use client";

import { useQuery } from "@tanstack/react-query";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";

interface DealsRatio {
  won: number;
  lost: number;
  open: number;
}

export function useDealsRatio() {
  return useQuery({
    queryKey: ["analytics", "deals-ratio"],
    queryFn: async (): Promise<{ data: DealsRatio }> => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/analytics/deals-ratio`);
      if (!res.ok) throw new Error("Failed to fetch deals ratio");
      return res.json();
    },
  });
}

export type { DealsRatio };
