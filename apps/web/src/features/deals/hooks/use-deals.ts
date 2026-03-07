"use client";

import { useQuery } from "@tanstack/react-query";
import { PAGINATION } from "@konnekt/config";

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

interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

interface DealListResponse {
  data: DealData[];
  pagination: PaginationMeta;
}

function buildParams(
  filters: Record<string, string | undefined>,
  page: number,
): URLSearchParams {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("pageSize", String(PAGINATION.DEFAULT_PAGE_SIZE));
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "") params.set(key, value);
  }
  return params;
}

export function useDeals(filters: Record<string, string | undefined> = {}, page = 1) {
  return useQuery({
    queryKey: ["deals", filters, page],
    queryFn: async (): Promise<DealListResponse> => {
      const params = buildParams(filters, page);
      const res = await fetch(`${API_URL}/api/v1/deals?${params}`, {
        credentials: "include",
      });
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
