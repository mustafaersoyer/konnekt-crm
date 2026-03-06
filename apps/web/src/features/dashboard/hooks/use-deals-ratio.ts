"use client";

import { useQuery } from "@tanstack/react-query";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

interface DealsRatio {
  won: number;
  lost: number;
  open: number;
}

export function useDealsRatio() {
  return useQuery({
    queryKey: ["analytics", "deals-ratio"],
    queryFn: async (): Promise<{ data: DealsRatio }> => {
      const res = await fetch(`${API_URL}/api/v1/analytics/deals-ratio`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch deals ratio");
      return res.json();
    },
  });
}

export type { DealsRatio };
