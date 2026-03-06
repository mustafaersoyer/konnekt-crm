"use client";

import { useQuery } from "@tanstack/react-query";
import type { CompanyData } from "./use-companies";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

interface CompanyResponse {
  data: CompanyData;
}

export function useCompany(id: string) {
  return useQuery({
    queryKey: ["companies", id],
    queryFn: async (): Promise<CompanyResponse> => {
      const res = await fetch(`${API_URL}/api/v1/companies/${id}`, {
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Failed to fetch company");
      }

      return res.json();
    },
    enabled: !!id,
  });
}
