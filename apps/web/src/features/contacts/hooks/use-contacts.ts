"use client";

import { useQuery } from "@tanstack/react-query";
import { PAGINATION } from "@konnekt/config";
import type { ContactListQuery } from "@konnekt/validators";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";

interface ContactData {
  id: string;
  firstName: string;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  title: string | null;
  source: string | null;
  avatarUrl: string | null;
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

interface ContactListResponse {
  data: ContactData[];
  pagination: PaginationMeta;
}

function buildParams(
  filters: Partial<ContactListQuery>,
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

export function useContacts(filters: Partial<ContactListQuery> = {}, page = 1) {
  return useQuery({
    queryKey: ["contacts", filters, page],
    queryFn: async (): Promise<ContactListResponse> => {
      const params = buildParams(filters, page);
      const res = await fetchWithAuth(`${API_URL}/api/v1/contacts?${params}`);
      if (!res.ok) throw new Error("Failed to fetch contacts");
      return res.json();
    },
  });
}

export type { ContactData };
