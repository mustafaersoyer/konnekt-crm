"use client";

import { useQuery } from "@tanstack/react-query";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";
import type { CompanyData } from "./use-companies";

interface CompanyResponse {
  data: CompanyData;
}

export function useCompany(id: string) {
  return useQuery({
    queryKey: ["companies", id],
    queryFn: async (): Promise<CompanyResponse> => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/companies/${id}`);

      if (!res.ok) {
        throw new Error("Failed to fetch company");
      }

      return res.json();
    },
    enabled: !!id,
  });
}
