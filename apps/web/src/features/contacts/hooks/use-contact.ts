"use client";

import { useQuery } from "@tanstack/react-query";
import { API_URL, fetchWithAuth } from "@/lib/fetch-with-auth";
import type { ContactData } from "./use-contacts";

interface ContactResponse {
  data: ContactData;
}

export function useContact(id: string) {
  return useQuery({
    queryKey: ["contacts", id],
    queryFn: async (): Promise<ContactResponse> => {
      const res = await fetchWithAuth(`${API_URL}/api/v1/contacts/${id}`);

      if (!res.ok) {
        throw new Error("Failed to fetch contact");
      }

      return res.json();
    },
    enabled: !!id,
  });
}
