"use client";

import { useQuery } from "@tanstack/react-query";
import type { CompanyListQuery } from "@relate/validators";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

interface CompanyData {
  id: string;
  name: string;
  domain: string | null;
  industry: string | null;
  size: string | null;
  address: string | null;
  phone: string | null;
  logoUrl: string | null;
  tags: string[] | null;
  customFields: Record<string, unknown>;
  ownerId: string | null;
  createdAt: string;
  updatedAt: string;
}

interface CompanyListResponse {
  data: CompanyData[];
  nextCursor: string | null;
  hasMore: boolean;
}

export function useCompanies(filters: Partial<CompanyListQuery> = {}) {
  return useQuery({
    queryKey: ["companies", filters],
    queryFn: async (): Promise<CompanyListResponse> => {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(filters)) {
        if (value !== undefined && value !== "") {
          params.set(key, String(value));
        }
      }

      const url = `${API_URL}/api/v1/companies${params.toString() ? `?${params}` : ""}`;
      const res = await fetch(url, { credentials: "include" });

      if (!res.ok) {
        throw new Error("Failed to fetch companies");
      }

      return res.json();
    },
  });
}

export type { CompanyData };
