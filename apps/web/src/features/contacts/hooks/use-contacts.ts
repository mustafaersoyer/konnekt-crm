"use client";

import { useQuery } from "@tanstack/react-query";
import type { ContactListQuery } from "@relate/validators";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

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

interface ContactListResponse {
  data: ContactData[];
  nextCursor: string | null;
  hasMore: boolean;
}

export function useContacts(filters: Partial<ContactListQuery> = {}) {
  return useQuery({
    queryKey: ["contacts", filters],
    queryFn: async (): Promise<ContactListResponse> => {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(filters)) {
        if (value !== undefined && value !== "") {
          params.set(key, String(value));
        }
      }

      const url = `${API_URL}/api/v1/contacts${params.toString() ? `?${params}` : ""}`;
      const res = await fetch(url, { credentials: "include" });

      if (!res.ok) {
        throw new Error("Failed to fetch contacts");
      }

      return res.json();
    },
  });
}

export type { ContactData };
