"use client";

import { useQuery } from "@tanstack/react-query";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";

export interface ApiKeyData {
  id: string;
  name: string;
  keyMasked: string;
  createdAt: string;
}

export function useApiKeys() {
  return useQuery({
    queryKey: ["api-keys"],
    queryFn: async (): Promise<{ data: ApiKeyData[] }> => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/api-keys`);
      if (!res.ok) throw new Error("Failed to fetch API keys");
      return res.json();
    },
  });
}
