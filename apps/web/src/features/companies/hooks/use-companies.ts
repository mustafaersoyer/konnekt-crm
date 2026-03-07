"use client";

import { useQuery } from "@tanstack/react-query";
import { PAGINATION } from "@konnekt/config";
import type { CompanyListQuery } from "@konnekt/validators";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";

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

interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

interface CompanyListResponse {
  data: CompanyData[];
  pagination: PaginationMeta;
}

function buildParams(
  filters: Partial<CompanyListQuery>,
  page: number,
): URLSearchParams {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("pageSize", String(PAGINATION.DEFAULT_PAGE_SIZE));
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "") {
      params.set(key, String(value));
    }
  }
  return params;
}

export function useCompanies(filters: Partial<CompanyListQuery> = {}, page = 1) {
  return useQuery({
    queryKey: ["companies", filters, page],
    queryFn: async (): Promise<CompanyListResponse> => {
      const params = buildParams(filters, page);
      const res = await fetchWithAuth(`${API_URL}/api/v1/companies?${params}`);
      if (!res.ok) throw new Error("Failed to fetch companies");
      return res.json();
    },
  });
}

export type { CompanyData };
