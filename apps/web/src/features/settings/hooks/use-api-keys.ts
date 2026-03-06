"use client";

import { useQuery } from "@tanstack/react-query";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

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
      const res = await fetch(`${API_URL}/api/v1/api-keys`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch API keys");
      return res.json();
    },
  });
}
